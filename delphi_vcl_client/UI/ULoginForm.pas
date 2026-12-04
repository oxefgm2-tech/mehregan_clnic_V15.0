unit ULoginForm;

interface

uses
  Winapi.Windows, Winapi.Messages, System.SysUtils, System.Classes,
  Vcl.Graphics, Vcl.Controls, Vcl.Forms, Vcl.Dialogs, Vcl.StdCtrls,
  Vcl.ExtCtrls,
  UCoreBaseTypes, UMehreganConfig, UMehreganBackendAdapter, UMehreganServices;

type
  TfrmLogin = class(TForm)
    pnlHeader: TPanel;
    lblClinicTitle: TLabel;
    lblSubtitle: TLabel;
    pnlCard: TPanel;
    lblRoleRoute: TLabel;
    cmbAuthRoute: TComboBox;
    btnLivenessChallenge: TButton;
    lblChallengeBox: TLabel;
    lblUsername: TLabel;
    edtUsername: TEdit;
    lblPassword: TLabel;
    edtPassword: TEdit;
    lblBackendUrl: TLabel;
    edtBackendUrl: TEdit;
    cmbBackendMode: TComboBox;
    btnTestBackend: TButton;
    btnLogin: TButton;
    lblStatus: TLabel;
    procedure FormCreate(Sender: TObject);
    procedure FormDestroy(Sender: TObject);
    procedure btnTestBackendClick(Sender: TObject);
    procedure btnLivenessChallengeClick(Sender: TObject);
    procedure btnLoginClick(Sender: TObject);
  private
    FConfig: TMehreganClientConfig;
    FClient: TMehreganBackendClient;
    FAuthService: TMehreganAuthService;
    procedure SyncConfigFromInputs;
  public
  end;

var
  frmLogin: TfrmLogin;

implementation

uses
  UMainForm;

{$R *.dfm}

procedure TfrmLogin.FormCreate(Sender: TObject);
begin
  BiDiMode := bdRightToLeft;
  FConfig := LoadMehreganClientConfig;
  FClient := TMehreganBackendClient.Create(FConfig);
  FAuthService := TMehreganAuthService.Create(FClient);

  edtBackendUrl.Text := FConfig.BaseUrl;
  case FConfig.BackendMode of
    btmDelphiDataSnap: cmbBackendMode.ItemIndex := 1;
    btmNodeRest:       cmbBackendMode.ItemIndex := 2;
  else
    cmbBackendMode.ItemIndex := 0;
  end;
  cmbAuthRoute.ItemIndex := 0;

  if not FConfig.EnableBiometricLogin then
  begin
    lblRoleRoute.Visible := False;
    cmbAuthRoute.Visible := False;
    btnLivenessChallenge.Visible := False;
    lblChallengeBox.Visible := False;
    lblPassword.Caption := 'رمز عبور:';

    // Compact vertical layout cleanly for password login
    lblUsername.Top := 24;
    edtUsername.Top := 20;
    lblPassword.Top := 68;
    edtPassword.Top := 64;
    lblBackendUrl.Top := 114;
    edtBackendUrl.Top := 110;
    cmbBackendMode.Top := 110;
    btnTestBackend.Top := 156;
    btnLogin.Top := 156;
    lblStatus.Top := 208;
    pnlCard.Height := 272;
    ClientHeight := 392;
  end;
end;

procedure TfrmLogin.FormDestroy(Sender: TObject);
begin
  FAuthService.Free;
  FClient.Free;
end;

procedure TfrmLogin.SyncConfigFromInputs;
begin
  FConfig.BaseUrl := Trim(edtBackendUrl.Text);
  case cmbBackendMode.ItemIndex of
    1: FConfig.BackendMode := btmDelphiDataSnap;
    2: FConfig.BackendMode := btmNodeRest;
  else
    FConfig.BackendMode := btmDelphiRest;
  end;
  FClient.ApplyConfig(FConfig);
end;

procedure TfrmLogin.btnTestBackendClick(Sender: TObject);
var
  Summary: string;
begin
  SyncConfigFromInputs;
  lblStatus.Caption := 'در حال بررسی اتصال به بک‌اند دلفی...';
  Application.ProcessMessages;
  if FClient.CheckBackendHealth(Summary) then
  begin
    lblStatus.Font.Color := clGreen;
    lblStatus.Caption := Summary;
    SaveMehreganClientConfig(FConfig);
  end
  else
  begin
    lblStatus.Font.Color := clMaroon;
    lblStatus.Caption := Summary;
  end;
end;

procedure TfrmLogin.btnLivenessChallengeClick(Sender: TObject);
var
  TargetRole, ErrMsg: string;
  Challenge: TBaseLivenessChallenge;
begin
  SyncConfigFromInputs;
  case cmbAuthRoute.ItemIndex of
    1: TargetRole := 'guardian';
    2: TargetRole := 'pet';
  else
    TargetRole := 'staff';
  end;

  if FAuthService.CreateLivenessChallenge(TargetRole, Challenge, ErrMsg) then
  begin
    lblChallengeBox.Caption := Format(
      'چالش Active Liveness (%s): %s | شناسه نشست: %s',
      [Challenge.ChallengeType, Challenge.PromptFa, Challenge.SessionId]
    );
    lblStatus.Font.Color := clNavy;
    lblStatus.Caption := 'چالش بیومتریک صادر شد. در صورت نبود دوربین، از ورود رمز عبور استفاده کنید.';
  end
  else
  begin
    lblStatus.Font.Color := clMaroon;
    lblStatus.Caption := 'خطا در صدور چالش بیومتریک: ' + ErrMsg;
  end;
end;

procedure TfrmLogin.btnLoginClick(Sender: TObject);
var
  ErrMsg: string;
  MainFrm: TfrmMain;
begin
  if (Trim(edtUsername.Text) = '') or (edtPassword.Text = '') then
  begin
    MessageDlg('لطفاً نام کاربری و رمز عبور را وارد کنید.', mtWarning, [mbOK], 0);
    Exit;
  end;

  SyncConfigFromInputs;
  lblStatus.Font.Color := clNavy;
  lblStatus.Caption := 'در حال احراز هویت با سرور بک‌اند...';
  Application.ProcessMessages;

  if FAuthService.LoginWithPassword(edtUsername.Text, edtPassword.Text, ErrMsg) then
  begin
    SaveMehreganClientConfig(FConfig);
    Hide;
    MainFrm := TfrmMain.CreateWithContext(Self, FClient, FAuthService, FConfig);
    try
      MainFrm.ShowModal;
    finally
      MainFrm.Free;
    end;
    FAuthService.Logout;
    edtPassword.Clear;
    Show;
  end
  else
  begin
    lblStatus.Font.Color := clRed;
    lblStatus.Caption := 'ورود ناموفق: ' + ErrMsg;
  end;
end;

end.
