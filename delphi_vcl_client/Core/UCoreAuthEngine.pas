unit UCoreAuthEngine;

{******************************************************************************
  Mother Class: TBaseAuthService
  Handles authentication (password fallback + active liveness session initiation),
  RBAC session tracking, and logout across any Delphi VCL Child application.
******************************************************************************}

interface

uses
  System.SysUtils, System.JSON,
  UCoreBaseTypes, UCoreHttpClient;

type
  TBaseAuthService = class
  protected
    FClient: TBaseBackendClient;
    FSession: TBaseUserSession;
    function GetLoginEndpoint: string; virtual;
    function GetLivenessCreateEndpoint: string; virtual;
    function GetLogoutEndpoint: string; virtual;
  public
    constructor Create(AClient: TBaseBackendClient);
    function LoginWithPassword(const AUsername, APassword: string;
      out AErrorMsg: string): Boolean; virtual;
    function CreateLivenessChallenge(const ATargetRole: string;
      out AChallenge: TBaseLivenessChallenge; out AErrorMsg: string): Boolean; virtual;
    procedure Logout; virtual;

    property Session: TBaseUserSession read FSession;
  end;

implementation

constructor TBaseAuthService.Create(AClient: TBaseBackendClient);
begin
  inherited Create;
  FClient := AClient;
  FSession.IsAuthenticated := False;
end;

function TBaseAuthService.GetLoginEndpoint: string;
begin
  Result := '/api/auth/login';
end;

function TBaseAuthService.GetLivenessCreateEndpoint: string;
begin
  Result := '/api/auth/liveness/create-session';
end;

function TBaseAuthService.GetLogoutEndpoint: string;
begin
  Result := '/api/auth/logout';
end;

function TBaseAuthService.LoginWithPassword(const AUsername, APassword: string;
  out AErrorMsg: string): Boolean;
var
  Body, RespObj, UserObj: TJSONObject;
  Res: TBaseApiResult;
  TokenVal: string;
begin
  Result := False;
  AErrorMsg := '';
  Body := TJSONObject.Create;
  try
    Body.AddPair('username', NormalizeDigitsToLatin(Trim(AUsername)));
    Body.AddPair('password', APassword);
    Res := FClient.PostJson(GetLoginEndpoint, Body);
  finally
    Body.Free;
  end;

  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  RespObj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if not Assigned(RespObj) then
  begin
    AErrorMsg := 'پاسخ نامعتبر از سرور احراز هویت دریافت شد.';
    Exit;
  end;

  try
    if RespObj.TryGetValue<string>('token', TokenVal) then
    begin
      FClient.BearerToken := TokenVal;
      FSession.Token := TokenVal;
      FSession.IsAuthenticated := True;
      RespObj.TryGetValue<Boolean>('mustChangePassword', FSession.MustChangePassword);

      if RespObj.TryGetValue<TJSONObject>('user', UserObj) then
      begin
        UserObj.TryGetValue<string>('username', FSession.Username);
        UserObj.TryGetValue<string>('name', FSession.DisplayName);
        UserObj.TryGetValue<string>('role', FSession.Role);
        UserObj.TryGetValue<string>('phone', FSession.Phone);
      end;
      Result := True;
    end
    else
    begin
      if not RespObj.TryGetValue<string>('error', AErrorMsg) then
        AErrorMsg := 'توکن نشست در پاسخ سرور یافت نشد.';
    end;
  finally
    RespObj.Free;
  end;
end;

function TBaseAuthService.CreateLivenessChallenge(const ATargetRole: string;
  out AChallenge: TBaseLivenessChallenge; out AErrorMsg: string): Boolean;
var
  Body, RespObj: TJSONObject;
  Res: TBaseApiResult;
begin
  Result := False;
  AErrorMsg := '';
  FillChar(AChallenge, SizeOf(AChallenge), 0);

  Body := TJSONObject.Create;
  try
    Body.AddPair('targetRole', ATargetRole);
    Res := FClient.PostJson(GetLivenessCreateEndpoint, Body);
  finally
    Body.Free;
  end;

  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  RespObj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if not Assigned(RespObj) then
  begin
    AErrorMsg := 'خطا در تحلیل چالش زنده‌بودن (Liveness).';
    Exit;
  end;
  try
    RespObj.TryGetValue<string>('sessionId', AChallenge.SessionId);
    RespObj.TryGetValue<string>('targetRole', AChallenge.TargetRole);
    RespObj.TryGetValue<string>('challengeType', AChallenge.ChallengeType);
    RespObj.TryGetValue<string>('challengePromptFa', AChallenge.PromptFa);
    RespObj.TryGetValue<Double>('expectedDurationSec', AChallenge.ExpectedDurationSec);
    Result := AChallenge.SessionId <> '';
  finally
    RespObj.Free;
  end;
end;

procedure TBaseAuthService.Logout;
begin
  if FSession.IsAuthenticated then
    FClient.PostJson(GetLogoutEndpoint, nil);
  FClient.BearerToken := '';
  FSession.Token := '';
  FSession.IsAuthenticated := False;
end;

end.
