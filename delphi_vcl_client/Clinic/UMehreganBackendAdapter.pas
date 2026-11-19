unit UMehreganBackendAdapter;

{******************************************************************************
  Child Class: TMehreganBackendClient extends TBaseBackendClient
  Connects the Windows VCL frontend to the existing Delphi Backend
  (REST / DataSnap / Horse / DMVC) or Mehregan Clinic API server, plus health probe.
******************************************************************************}

interface

uses
  System.SysUtils, System.JSON,
  UCoreBaseTypes, UCoreHttpClient, UMehreganConfig;

type
  TMehreganBackendClient = class(TBaseBackendClient)
  private
    FConfig: TMehreganClientConfig;
  public
    constructor Create(const AConfig: TMehreganClientConfig);
    procedure ApplyConfig(const AConfig: TMehreganClientConfig);
    function CheckBackendHealth(out AHealthSummary: string): Boolean;
    property Config: TMehreganClientConfig read FConfig;
  end;

implementation

constructor TMehreganBackendClient.Create(const AConfig: TMehreganClientConfig);
begin
  inherited Create(AConfig.BaseUrl, AConfig.BackendMode, AConfig.DataSnapPrefix);
  ApplyConfig(AConfig);
end;

procedure TMehreganBackendClient.ApplyConfig(const AConfig: TMehreganClientConfig);
begin
  FConfig := AConfig;
  FBaseUrl := ExcludeTrailingPathDelimiter(Trim(AConfig.BaseUrl));
  FTransportMode := AConfig.BackendMode;
  FDataSnapPrefix := AConfig.DataSnapPrefix;
  FHttp.ConnectionTimeout := AConfig.ConnectTimeoutMs;
  FHttp.ResponseTimeout := AConfig.ResponseTimeoutMs;
end;

function TMehreganBackendClient.CheckBackendHealth(out AHealthSummary: string): Boolean;
var
  Res: TBaseApiResult;
  Obj: TJSONObject;
  StatusStr: string;
begin
  Result := False;
  Res := GetJson(FConfig.Endpoints.HealthPath);
  if not Res.Success then
  begin
    AHealthSummary := 'عدم دسترسی به بک‌اند: ' + Res.ErrorMessage;
    Exit;
  end;

  Obj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if Assigned(Obj) then
  try
    if not Obj.TryGetValue<string>('status', StatusStr) then
      StatusStr := 'OK';
    AHealthSummary := Format('متصل (HTTP %d | وضعیت: %s | آدرس: %s)',
      [Res.StatusCode, StatusStr, FBaseUrl]);
    Result := True;
  finally
    Obj.Free;
  end
  else
  begin
    AHealthSummary := Format('متصل (HTTP %d)', [Res.StatusCode]);
    Result := True;
  end;
end;

end.
