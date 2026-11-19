unit UMehreganServices;

{******************************************************************************
  Child Domain Services extending Delphi Mother Core Engines:
  - TMehreganAuthService       <-- TBaseAuthService
  - TMehreganTicketingService  <-- TBaseTicketingService
  - TMehreganAccountingService <-- TBaseAccountingService
  - TMehreganBaleService       <-- TBaseBaleService
  - TMehreganPatientService    (Veterinary Clinic Registry & Microchip)
******************************************************************************}

interface

uses
  System.SysUtils, System.JSON,
  UCoreBaseTypes, UCoreAuthEngine, UCoreTicketingEngine,
  UCoreAccountingEngine, UCoreBaleEngine,
  UMehreganConfig, UMehreganBackendAdapter;

type
  TMehreganPatientItem = record
    Id: string;
    Name: string;
    Species: string;
    Breed: string;
    OwnerName: string;
    OwnerPhone: string;
    MicrochipNumber: string;
    StatusInClinic: string;
  end;

  TMehreganAuthService = class(TBaseAuthService)
  private
    FAdapter: TMehreganBackendClient;
  protected
    function GetLoginEndpoint: string; override;
    function GetLivenessCreateEndpoint: string; override;
  public
    constructor Create(AAdapter: TMehreganBackendClient);
  end;

  TMehreganTicketingService = class(TBaseTicketingService)
  private
    FAdapter: TMehreganBackendClient;
  protected
    function GetTicketsEndpoint: string; override;
  public
    constructor Create(AAdapter: TMehreganBackendClient);
  end;

  TMehreganAccountingService = class(TBaseAccountingService)
  private
    FAdapter: TMehreganBackendClient;
  protected
    function GetInvoicesEndpoint: string; override;
    function GetPayEndpoint(const AInvoiceId: string): string; override;
    function GetVoucherEndpoint(const AInvoiceId: string): string; override;
  public
    constructor Create(AAdapter: TMehreganBackendClient);
  end;

  TMehreganBaleService = class(TBaseBaleService)
  private
    FAdapter: TMehreganBackendClient;
  protected
    function GetBaleInfoEndpoint: string; override;
    function GetSmsStatusEndpoint: string; override;
    function GetSmsQuickSendEndpoint: string; override;
  public
    constructor Create(AAdapter: TMehreganBackendClient);
  end;

  TMehreganPatientService = class
  private
    FAdapter: TMehreganBackendClient;
  public
    constructor Create(AAdapter: TMehreganBackendClient);
    function FetchPatients(out AList: TArray<TMehreganPatientItem>;
      out AErrorMsg: string): Boolean;
  end;

implementation

{ TMehreganAuthService }

constructor TMehreganAuthService.Create(AAdapter: TMehreganBackendClient);
begin
  inherited Create(AAdapter);
  FAdapter := AAdapter;
end;

function TMehreganAuthService.GetLoginEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.AuthLoginPath;
end;

function TMehreganAuthService.GetLivenessCreateEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.AuthLivenessCreatePath;
end;

{ TMehreganTicketingService }

constructor TMehreganTicketingService.Create(AAdapter: TMehreganBackendClient);
begin
  inherited Create(AAdapter);
  FAdapter := AAdapter;
end;

function TMehreganTicketingService.GetTicketsEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.TicketsPath;
end;

{ TMehreganAccountingService }

constructor TMehreganAccountingService.Create(AAdapter: TMehreganBackendClient);
begin
  inherited Create(AAdapter);
  FAdapter := AAdapter;
end;

function TMehreganAccountingService.GetInvoicesEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.InvoicesPath;
end;

function TMehreganAccountingService.GetPayEndpoint(const AInvoiceId: string): string;
begin
  Result := StringReplace(FAdapter.Config.Endpoints.InvoicePayPath, '{id}',
    AInvoiceId, [rfReplaceAll, rfIgnoreCase]);
end;

function TMehreganAccountingService.GetVoucherEndpoint(const AInvoiceId: string): string;
begin
  Result := StringReplace(FAdapter.Config.Endpoints.InvoiceVoucherPath, '{id}',
    AInvoiceId, [rfReplaceAll, rfIgnoreCase]);
end;

{ TMehreganBaleService }

constructor TMehreganBaleService.Create(AAdapter: TMehreganBackendClient);
begin
  inherited Create(AAdapter);
  FAdapter := AAdapter;
end;

function TMehreganBaleService.GetBaleInfoEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.BaleInfoPath;
end;

function TMehreganBaleService.GetSmsStatusEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.SmsStatusPath;
end;

function TMehreganBaleService.GetSmsQuickSendEndpoint: string;
begin
  Result := FAdapter.Config.Endpoints.SmsSendPath;
end;

{ TMehreganPatientService }

constructor TMehreganPatientService.Create(AAdapter: TMehreganBackendClient);
begin
  inherited Create;
  FAdapter := AAdapter;
end;

function TMehreganPatientService.FetchPatients(out AList: TArray<TMehreganPatientItem>;
  out AErrorMsg: string): Boolean;
var
  Res: TBaseApiResult;
  RespObj, Obj: TJSONObject;
  Arr: TJSONArray;
  I: Integer;
begin
  Result := False;
  AErrorMsg := '';
  SetLength(AList, 0);

  Res := FAdapter.GetJson(FAdapter.Config.Endpoints.PatientsPath);
  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  RespObj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if not Assigned(RespObj) then
  begin
    AErrorMsg := 'پاسخ فهرست بیماران معتبر نیست.';
    Exit;
  end;

  try
    if RespObj.TryGetValue<TJSONArray>('data', Arr) then
    begin
      SetLength(AList, Arr.Count);
      for I := 0 to Arr.Count - 1 do
      begin
        Obj := Arr.Items[I] as TJSONObject;
        if Assigned(Obj) then
        begin
          Obj.TryGetValue<string>('id', AList[I].Id);
          Obj.TryGetValue<string>('name', AList[I].Name);
          Obj.TryGetValue<string>('species', AList[I].Species);
          Obj.TryGetValue<string>('breed', AList[I].Breed);
          Obj.TryGetValue<string>('ownerName', AList[I].OwnerName);
          Obj.TryGetValue<string>('ownerPhone', AList[I].OwnerPhone);
          Obj.TryGetValue<string>('microchipNumber', AList[I].MicrochipNumber);
          Obj.TryGetValue<string>('statusInClinic', AList[I].StatusInClinic);
        end;
      end;
      Result := True;
    end;
  finally
    RespObj.Free;
  end;
end;

end.
