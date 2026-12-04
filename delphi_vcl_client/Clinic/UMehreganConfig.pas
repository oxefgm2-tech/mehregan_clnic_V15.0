unit UMehreganConfig;

{******************************************************************************
  Child Specialization: Mehregan Pet Clinic INI Configuration & Profile
******************************************************************************}

interface

uses
  System.SysUtils, System.IniFiles, UCoreBaseTypes;

type
  TMehreganEndpointMap = record
    HealthPath: string;
    AuthLoginPath: string;
    AuthLivenessCreatePath: string;
    PatientsPath: string;
    TicketsPath: string;
    InvoicesPath: string;
    InvoicePayPath: string;
    InvoiceVoucherPath: string;
    BaleInfoPath: string;
    SmsStatusPath: string;
    SmsSendPath: string;
  end;

  TMehreganClientConfig = record
    BackendMode: TBackendTransportMode;
    BaseUrl: string;
    DataSnapPrefix: string;
    ConnectTimeoutMs: Integer;
    ResponseTimeoutMs: Integer;
    EnableBiometricLogin: Boolean;
    Endpoints: TMehreganEndpointMap;
    Brand: TBaseTenantProfile;
  end;

function LoadMehreganClientConfig(const AIniPath: string = ''): TMehreganClientConfig;
procedure SaveMehreganClientConfig(const ACfg: TMehreganClientConfig;
  const AIniPath: string = '');

implementation

function ResolveIniFilePath(const ACustomPath: string): string;
begin
  if Trim(ACustomPath) <> '' then
    Result := ACustomPath
  else
    Result := ExtractFilePath(ParamStr(0)) + 'mehregan_client.ini';
end;

function ParseModeStr(const AMode: string): TBackendTransportMode;
begin
  if SameText(Trim(AMode), 'delphi_datasnap') then
    Result := btmDelphiDataSnap
  else if SameText(Trim(AMode), 'node_rest') then
    Result := btmNodeRest
  else
    Result := btmDelphiRest;
end;

function ModeToStr(AMode: TBackendTransportMode): string;
begin
  case AMode of
    btmDelphiDataSnap: Result := 'delphi_datasnap';
    btmNodeRest:       Result := 'node_rest';
  else
    Result := 'delphi_rest';
  end;
end;

function LoadMehreganClientConfig(const AIniPath: string): TMehreganClientConfig;
var
  Ini: TIniFile;
  FilePath: string;
begin
  FilePath := ResolveIniFilePath(AIniPath);
  Ini := TIniFile.Create(FilePath);
  try
    Result.BackendMode := ParseModeStr(Ini.ReadString('Backend', 'BackendMode', 'delphi_rest'));
    Result.BaseUrl := Ini.ReadString('Backend', 'BaseUrl', 'http://127.0.0.1:8080');
    Result.DataSnapPrefix := Ini.ReadString('Backend', 'DataSnapPrefix', '/datasnap/rest/TServerMethods1');
    Result.ConnectTimeoutMs := Ini.ReadInteger('Backend', 'ConnectTimeoutMs', 6000);
    Result.ResponseTimeoutMs := Ini.ReadInteger('Backend', 'ResponseTimeoutMs', 15000);
    Result.EnableBiometricLogin := Ini.ReadBool('Auth', 'EnableBiometricLogin', False);

    Result.Endpoints.HealthPath := Ini.ReadString('Endpoints', 'HealthPath', '/api/health');
    Result.Endpoints.AuthLoginPath := Ini.ReadString('Endpoints', 'AuthLoginPath', '/api/auth/login');
    Result.Endpoints.AuthLivenessCreatePath := Ini.ReadString('Endpoints', 'AuthLivenessCreatePath', '/api/auth/liveness/create-session');
    Result.Endpoints.PatientsPath := Ini.ReadString('Endpoints', 'PatientsPath', '/api/patients');
    Result.Endpoints.TicketsPath := Ini.ReadString('Endpoints', 'TicketsPath', '/api/tasks');
    Result.Endpoints.InvoicesPath := Ini.ReadString('Endpoints', 'InvoicesPath', '/api/invoices');
    Result.Endpoints.InvoicePayPath := Ini.ReadString('Endpoints', 'InvoicePayPath', '/api/invoices/{id}/pay');
    Result.Endpoints.InvoiceVoucherPath := Ini.ReadString('Endpoints', 'InvoiceVoucherPath', '/api/invoices/{id}/voucher');
    Result.Endpoints.BaleInfoPath := Ini.ReadString('Endpoints', 'BaleInfoPath', '/api/bale/config/clinic-info');
    Result.Endpoints.SmsStatusPath := Ini.ReadString('Endpoints', 'SmsStatusPath', '/api/sms/status');
    Result.Endpoints.SmsSendPath := Ini.ReadString('Endpoints', 'SmsSendPath', '/api/sms/send-quick');

    Result.Brand.TenantId := 'mehregan-vet-clinic';
    Result.Brand.BrandNameFa := Ini.ReadString('Brand', 'ClinicNameFa', 'کلینیک اختصاصی حیوانات خانگی مهرگان');
    Result.Brand.BrandNameEn := 'Mehregan Pet Clinic';
    Result.Brand.DomainUrl := Ini.ReadString('Brand', 'DomainUrl', 'https://mehreganpetclinic.ir');
    Result.Brand.NeshanMapUrl := Ini.ReadString('Brand', 'NeshanMapUrl', 'https://nshn.ir/32_bZnCYQxaMFQ');
    Result.Brand.Phone := '03136292278';
    Result.Brand.EmergencyPhone := '093021820044';
  finally
    Ini.Free;
  end;
end;

procedure SaveMehreganClientConfig(const ACfg: TMehreganClientConfig;
  const AIniPath: string);
var
  Ini: TIniFile;
  FilePath: string;
begin
  FilePath := ResolveIniFilePath(AIniPath);
  Ini := TIniFile.Create(FilePath);
  try
    Ini.WriteString('Backend', 'BackendMode', ModeToStr(ACfg.BackendMode));
    Ini.WriteString('Backend', 'BaseUrl', ACfg.BaseUrl);
    Ini.WriteString('Backend', 'DataSnapPrefix', ACfg.DataSnapPrefix);
    Ini.WriteInteger('Backend', 'ConnectTimeoutMs', ACfg.ConnectTimeoutMs);
    Ini.WriteInteger('Backend', 'ResponseTimeoutMs', ACfg.ResponseTimeoutMs);
    Ini.WriteBool('Auth', 'EnableBiometricLogin', ACfg.EnableBiometricLogin);

    Ini.WriteString('Endpoints', 'HealthPath', ACfg.Endpoints.HealthPath);
    Ini.WriteString('Endpoints', 'AuthLoginPath', ACfg.Endpoints.AuthLoginPath);
    Ini.WriteString('Endpoints', 'AuthLivenessCreatePath', ACfg.Endpoints.AuthLivenessCreatePath);
    Ini.WriteString('Endpoints', 'PatientsPath', ACfg.Endpoints.PatientsPath);
    Ini.WriteString('Endpoints', 'TicketsPath', ACfg.Endpoints.TicketsPath);
    Ini.WriteString('Endpoints', 'InvoicesPath', ACfg.Endpoints.InvoicesPath);
    Ini.WriteString('Endpoints', 'InvoicePayPath', ACfg.Endpoints.InvoicePayPath);
    Ini.WriteString('Endpoints', 'InvoiceVoucherPath', ACfg.Endpoints.InvoiceVoucherPath);
    Ini.WriteString('Endpoints', 'BaleInfoPath', ACfg.Endpoints.BaleInfoPath);
    Ini.WriteString('Endpoints', 'SmsStatusPath', ACfg.Endpoints.SmsStatusPath);
    Ini.WriteString('Endpoints', 'SmsSendPath', ACfg.Endpoints.SmsSendPath);

    Ini.WriteString('Brand', 'ClinicNameFa', ACfg.Brand.BrandNameFa);
    Ini.WriteString('Brand', 'DomainUrl', ACfg.Brand.DomainUrl);
    Ini.WriteString('Brand', 'NeshanMapUrl', ACfg.Brand.NeshanMapUrl);
  finally
    Ini.Free;
  end;
end;

end.
