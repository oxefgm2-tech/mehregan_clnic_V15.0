program MehreganClinicVCL;

uses
  Vcl.Forms,
  UCoreBaseTypes in 'Core\UCoreBaseTypes.pas',
  UCoreHttpClient in 'Core\UCoreHttpClient.pas',
  UCoreAuthEngine in 'Core\UCoreAuthEngine.pas',
  UCoreTicketingEngine in 'Core\UCoreTicketingEngine.pas',
  UCoreAccountingEngine in 'Core\UCoreAccountingEngine.pas',
  UCoreBaleEngine in 'Core\UCoreBaleEngine.pas',
  UMehreganConfig in 'Clinic\UMehreganConfig.pas',
  UMehreganBackendAdapter in 'Clinic\UMehreganBackendAdapter.pas',
  UMehreganServices in 'Clinic\UMehreganServices.pas',
  ULoginForm in 'UI\ULoginForm.pas' {frmLogin},
  UMainForm in 'UI\UMainForm.pas' {frmMain};

{$R *.res}

begin
  Application.Initialize;
  Application.MainFormOnTaskbar := True;
  Application.BiDiMode := bdRightToLeft;
  Application.Title := 'کلینیک اختصاصی حیوانات خانگی مهرگان - کلاینت دلفی VCL';
  Application.CreateForm(TfrmLogin, frmLogin);
  Application.Run;
end.
