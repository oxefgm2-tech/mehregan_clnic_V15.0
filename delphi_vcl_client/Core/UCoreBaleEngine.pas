unit UCoreBaleEngine;

{******************************************************************************
  Mother Class: TBaseBaleService
  Cross-project Messenger (Bale) + SMS gateway status & quick-send service
  for Delphi VCL desktop applications.
******************************************************************************}

interface

uses
  System.SysUtils, System.JSON,
  UCoreBaseTypes, UCoreHttpClient;

type
  TBaseBaleService = class
  protected
    FClient: TBaseBackendClient;
    function GetBaleInfoEndpoint: string; virtual;
    function GetSmsStatusEndpoint: string; virtual;
    function GetSmsQuickSendEndpoint: string; virtual;
  public
    constructor Create(AClient: TBaseBackendClient);
    function FetchBaleBotSnapshot(out APrettySummary: string;
      out AErrorMsg: string): Boolean; virtual;
    function FetchSmsStatus(out AStatusSummary: string;
      out AErrorMsg: string): Boolean; virtual;
    function SendQuickSms(const ARecipient, AMessageText: string;
      out AErrorMsg: string): Boolean; virtual;
  end;

implementation

constructor TBaseBaleService.Create(AClient: TBaseBackendClient);
begin
  inherited Create;
  FClient := AClient;
end;

function TBaseBaleService.GetBaleInfoEndpoint: string;
begin
  Result := '/api/bale/config/clinic-info';
end;

function TBaseBaleService.GetSmsStatusEndpoint: string;
begin
  Result := '/api/sms/status';
end;

function TBaseBaleService.GetSmsQuickSendEndpoint: string;
begin
  Result := '/api/sms/send-quick';
end;

function TBaseBaleService.FetchBaleBotSnapshot(out APrettySummary: string;
  out AErrorMsg: string): Boolean;
var
  Res: TBaseApiResult;
  Obj: TJSONObject;
  BrandName, PhoneStr, NeshanStr: string;
begin
  Result := False;
  AErrorMsg := '';
  APrettySummary := '';

  Res := FClient.GetJson(GetBaleInfoEndpoint);
  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  Obj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if Assigned(Obj) then
  try
    Obj.TryGetValue<string>('name', BrandName);
    Obj.TryGetValue<string>('phone', PhoneStr);
    Obj.TryGetValue<string>('neshan_link', NeshanStr);
    APrettySummary := Format(
      'نام در ربات بله: %s' + sLineBreak +
      'تلفن ثبت‌شده: %s' + sLineBreak +
      'لینک مسیریاب نشان: %s',
      [BrandName, PhoneStr, NeshanStr]
    );
    Result := True;
  finally
    Obj.Free;
  end;
end;

function TBaseBaleService.FetchSmsStatus(out AStatusSummary: string;
  out AErrorMsg: string): Boolean;
var
  Res: TBaseApiResult;
  Obj, DataObj: TJSONObject;
  CreditVal: Double;
  SenderNum, StatusStr: string;
begin
  Result := False;
  AErrorMsg := '';
  AStatusSummary := '';

  Res := FClient.GetJson(GetSmsStatusEndpoint);
  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  Obj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if Assigned(Obj) then
  try
    if Obj.TryGetValue<TJSONObject>('data', DataObj) then
    begin
      DataObj.TryGetValue<Double>('credit', CreditVal);
      DataObj.TryGetValue<string>('senderNumber', SenderNum);
      DataObj.TryGetValue<string>('creditStatus', StatusStr);
      AStatusSummary := Format(
        'وضعیت درگاه پیامک: %s | سرشماره: %s | اعتبار: %.0n ریال',
        [StatusStr, SenderNum, CreditVal]
      );
      Result := True;
    end;
  finally
    Obj.Free;
  end;
end;

function TBaseBaleService.SendQuickSms(const ARecipient, AMessageText: string;
  out AErrorMsg: string): Boolean;
var
  Body: TJSONObject;
  RecipientsArr: TJSONArray;
  Res: TBaseApiResult;
begin
  Body := TJSONObject.Create;
  try
    RecipientsArr := TJSONArray.Create;
    RecipientsArr.Add(NormalizeDigitsToLatin(Trim(ARecipient)));
    Body.AddPair('recipients', RecipientsArr);
    Body.AddPair('message', Trim(AMessageText));
    Res := FClient.PostJson(GetSmsQuickSendEndpoint, Body);
  finally
    Body.Free;
  end;
  Result := Res.Success;
  AErrorMsg := Res.ErrorMessage;
end;

end.
