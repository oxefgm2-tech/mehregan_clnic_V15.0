unit UCoreHttpClient;

{******************************************************************************
  Mother Class: TBaseBackendClient
  Cross-project HTTP/REST & Delphi DataSnap transport base using standard RTL
  System.Net.HttpClient (zero external dependencies).
******************************************************************************}

interface

uses
  System.SysUtils, System.Classes, System.JSON,
  System.Net.HttpClient, System.Net.URLClient,
  UCoreBaseTypes;

type
  TBaseBackendClient = class
  protected
    FHttp: THTTPClient;
    FBaseUrl: string;
    FBearerToken: string;
    FTransportMode: TBackendTransportMode;
    FDataSnapPrefix: string;
    function BuildUrl(const APath: string): string; virtual;
    function ExecuteRequest(const AMethod, APath: string;
      const APayload: TJSONValue = nil): TBaseApiResult; virtual;
  public
    constructor Create(const ABaseUrl: string;
      AMode: TBackendTransportMode = btmDelphiRest;
      const ADataSnapPrefix: string = '/datasnap/rest/TServerMethods1');
    destructor Destroy; override;

    function GetJson(const APath: string): TBaseApiResult;
    function PostJson(const APath: string; const APayload: TJSONObject): TBaseApiResult;
    function PatchJson(const APath: string; const APayload: TJSONObject): TBaseApiResult;
    function DeleteJson(const APath: string): TBaseApiResult;

    property BaseUrl: string read FBaseUrl write FBaseUrl;
    property BearerToken: string read FBearerToken write FBearerToken;
    property TransportMode: TBackendTransportMode read FTransportMode write FTransportMode;
    property DataSnapPrefix: string read FDataSnapPrefix write FDataSnapPrefix;
  end;

implementation

constructor TBaseBackendClient.Create(const ABaseUrl: string;
  AMode: TBackendTransportMode; const ADataSnapPrefix: string);
begin
  inherited Create;
  FHttp := THTTPClient.Create;
  FHttp.ConnectionTimeout := 6000;
  FHttp.ResponseTimeout := 15000;
  FHttp.Accept := 'application/json';
  FHttp.ContentType := 'application/json; charset=utf-8';
  FBaseUrl := ExcludeTrailingPathDelimiter(Trim(ABaseUrl));
  FTransportMode := AMode;
  FDataSnapPrefix := ADataSnapPrefix;
end;

destructor TBaseBackendClient.Destroy;
begin
  FHttp.Free;
  inherited Destroy;
end;

function TBaseBackendClient.BuildUrl(const APath: string): string;
var
  CleanPath: string;
begin
  CleanPath := Trim(APath);
  if (CleanPath <> '') and (CleanPath[1] <> '/') then
    CleanPath := '/' + CleanPath;

  if (FTransportMode = btmDelphiDataSnap) and (FDataSnapPrefix <> '') then
    Result := FBaseUrl + FDataSnapPrefix + CleanPath
  else
    Result := FBaseUrl + CleanPath;
end;

function TBaseBackendClient.ExecuteRequest(const AMethod, APath: string;
  const APayload: TJSONValue): TBaseApiResult;
var
  Resp: IHTTPResponse;
  Headers: TNetHeaders;
  BodyStream: TStringStream;
  FullUrl, ErrMsg: string;
  JsonObj: TJSONObject;
begin
  Result.Success := False;
  Result.StatusCode := 0;
  Result.RawBody := '';
  Result.ErrorMessage := '';

  FullUrl := BuildUrl(APath);

  if FBearerToken <> '' then
  begin
    SetLength(Headers, 2);
    Headers[0] := TNameValuePair.Create('Authorization', 'Bearer ' + FBearerToken);
    Headers[1] := TNameValuePair.Create('X-Client-Platform', 'Delphi-VCL');
  end
  else
  begin
    SetLength(Headers, 1);
    Headers[0] := TNameValuePair.Create('X-Client-Platform', 'Delphi-VCL');
  end;

  BodyStream := nil;
  try
    try
      if Assigned(APayload) then
        BodyStream := TStringStream.Create(APayload.ToJSON, TEncoding.UTF8);

      if SameText(AMethod, 'GET') then
        Resp := FHttp.Get(FullUrl, nil, Headers)
      else if SameText(AMethod, 'POST') then
        Resp := FHttp.Post(FullUrl, BodyStream, nil, Headers)
      else if SameText(AMethod, 'PATCH') then
        Resp := FHttp.Patch(FullUrl, BodyStream, nil, Headers)
      else if SameText(AMethod, 'DELETE') then
        Resp := FHttp.Delete(FullUrl, nil, Headers)
      else
        raise Exception.CreateFmt('Unsupported HTTP method: %s', [AMethod]);

      Result.StatusCode := Resp.StatusCode;
      Result.RawBody := Resp.ContentAsString(TEncoding.UTF8);
      Result.Success := (Resp.StatusCode >= 200) and (Resp.StatusCode < 300);

      if not Result.Success then
      begin
        ErrMsg := Format('HTTP %d', [Resp.StatusCode]);
        JsonObj := TJSONObject.ParseJSONValue(Result.RawBody) as TJSONObject;
        try
          if Assigned(JsonObj) and JsonObj.TryGetValue<string>('error', ErrMsg) then
            Result.ErrorMessage := ErrMsg
          else
            Result.ErrorMessage := ErrMsg;
        finally
          JsonObj.Free;
        end;
      end;
    except
      on E: Exception do
      begin
        Result.Success := False;
        Result.ErrorMessage := 'خطای ارتباط با بک‌اند: ' + E.Message;
      end;
    end;
  finally
    BodyStream.Free;
  end;
end;

function TBaseBackendClient.GetJson(const APath: string): TBaseApiResult;
begin
  Result := ExecuteRequest('GET', APath, nil);
end;

function TBaseBackendClient.PostJson(const APath: string;
  const APayload: TJSONObject): TBaseApiResult;
begin
  Result := ExecuteRequest('POST', APath, APayload);
end;

function TBaseBackendClient.PatchJson(const APath: string;
  const APayload: TJSONObject): TBaseApiResult;
begin
  Result := ExecuteRequest('PATCH', APath, APayload);
end;

function TBaseBackendClient.DeleteJson(const APath: string): TBaseApiResult;
begin
  Result := ExecuteRequest('DELETE', APath, nil);
end;

end.
