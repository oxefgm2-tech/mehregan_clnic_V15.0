unit UMainForm;

interface

uses
  Winapi.Windows, Winapi.Messages, System.SysUtils, System.Classes,
  Vcl.Graphics, Vcl.Controls, Vcl.Forms, Vcl.Dialogs, Vcl.ComCtrls,
  Vcl.StdCtrls, Vcl.ExtCtrls, Vcl.Grids,
  UCoreBaseTypes, UMehreganConfig, UMehreganBackendAdapter, UMehreganServices;

type
  TfrmMain = class(TForm)
    pnlTopBar: TPanel;
    lblUserWelcome: TLabel;
    btnRefreshAll: TButton;
    btnLogout: TButton;
    pcMain: TPageControl;
    tsPatients: TTabSheet;
    tsTicketing: TTabSheet;
    tsAccounting: TTabSheet;
    tsBaleSms: TTabSheet;
    tsSettings: TTabSheet;
    sgPatients: TStringGrid;
    pnlTicketsTop: TPanel;
    edtTicketTitle: TEdit;
    edtTicketAssignee: TEdit;
    cmbTicketDept: TComboBox;
    cmbTicketPriority: TComboBox;
    btnCreateTicket: TButton;
    sgTickets: TStringGrid;
    pnlTicketsBottom: TPanel;
    btnCompleteTicket: TButton;
    sgInvoices: TStringGrid;
    pnlAccountingActions: TPanel;
    cmbPayMethod: TComboBox;
    chkAutoParsian: TCheckBox;
    btnSettleInvoice: TButton;
    btnViewVoucher: TButton;
    memoVoucher: TMemo;
    pnlBaleLeft: TPanel;
    btnFetchBaleInfo: TButton;
    memoBaleInfo: TMemo;
    pnlSmsRight: TPanel;
    lblSmsStatus: TLabel;
    edtSmsRecipient: TEdit;
    memoSmsBody: TMemo;
    btnSendQuickSms: TButton;
    lblSettingsBaseUrl: TLabel;
    edtSettingsBaseUrl: TEdit;
    lblSettingsDataSnap: TLabel;
    edtSettingsDataSnap: TEdit;
    lblSettingsNeshan: TLabel;
    edtSettingsNeshan: TEdit;
    btnSaveSettings: TButton;
    sbMain: TStatusBar;
    procedure FormDestroy(Sender: TObject);
    procedure btnRefreshAllClick(Sender: TObject);
    procedure btnLogoutClick(Sender: TObject);
    procedure btnCreateTicketClick(Sender: TObject);
    procedure btnCompleteTicketClick(Sender: TObject);
    procedure btnSettleInvoiceClick(Sender: TObject);
    procedure btnViewVoucherClick(Sender: TObject);
    procedure btnFetchBaleInfoClick(Sender: TObject);
    procedure btnSendQuickSmsClick(Sender: TObject);
    procedure btnSaveSettingsClick(Sender: TObject);
  private
    FClient: TMehreganBackendClient;
    FAuthService: TMehreganAuthService;
    FTicketService: TMehreganTicketingService;
    FAccountingService: TMehreganAccountingService;
    FBaleService: TMehreganBaleService;
    FPatientService: TMehreganPatientService;
    FConfig: TMehreganClientConfig;
    FInvoices: TArray<TBaseInvoiceItem>;
    FTickets: TArray<TBaseTicketItem>;
    procedure LoadPatientsGrid;
    procedure LoadTicketsGrid;
    procedure LoadInvoicesGrid;
    procedure LoadBaleAndSms;
  public
    constructor CreateWithContext(AOwner: TComponent;
      AClient: TMehreganBackendClient;
      AAuth: TMehreganAuthService;
      const ACfg: TMehreganClientConfig);
  end;

var
  frmMain: TfrmMain;

implementation

{$R *.dfm}

constructor TfrmMain.CreateWithContext(AOwner: TComponent;
  AClient: TMehreganBackendClient; AAuth: TMehreganAuthService;
  const ACfg: TMehreganClientConfig);
begin
  inherited Create(AOwner);
  BiDiMode := bdRightToLeft;
  FClient := AClient;
  FAuthService := AAuth;
  FConfig := ACfg;

  FTicketService := TMehreganTicketingService.Create(FClient);
  FAccountingService := TMehreganAccountingService.Create(FClient);
  FBaleService := TMehreganBaleService.Create(FClient);
  FPatientService := TMehreganPatientService.Create(FClient);

  lblUserWelcome.Caption := Format('کاربر فعال: %s (%s) | نقش: %s',
    [FAuthService.Session.DisplayName, FAuthService.Session.Username, FAuthService.Session.Role]);
  sbMain.SimpleText := 'متصل به بک‌اند: ' + FConfig.BaseUrl;

  edtSettingsBaseUrl.Text := FConfig.BaseUrl;
  edtSettingsDataSnap.Text := FConfig.DataSnapPrefix;
  edtSettingsNeshan.Text := FConfig.Brand.NeshanMapUrl;

  cmbTicketDept.ItemIndex := 0;
  cmbTicketPriority.ItemIndex := 1;
  cmbPayMethod.ItemIndex := 1;

  btnRefreshAllClick(Self);
end;

procedure TfrmMain.FormDestroy(Sender: TObject);
begin
  FTicketService.Free;
  FAccountingService.Free;
  FBaleService.Free;
  FPatientService.Free;
end;

procedure TfrmMain.LoadPatientsGrid;
var
  Items: TArray<TMehreganPatientItem>;
  ErrMsg: string;
  I: Integer;
begin
  sgPatients.ColCount := 6;
  sgPatients.Cells[0, 0] := 'شناسه';
  sgPatients.Cells[1, 0] := 'نام پت';
  sgPatients.Cells[2, 0] := 'گونه / نژاد';
  sgPatients.Cells[3, 0] := 'سرپرست';
  sgPatients.Cells[4, 0] := 'موبایل';
  sgPatients.Cells[5, 0] := 'کد میکروچیپ';

  if not FPatientService.FetchPatients(Items, ErrMsg) then
  begin
    sbMain.SimpleText := 'خطا در دریافت بیماران: ' + ErrMsg;
    Exit;
  end;

  sgPatients.RowCount := Length(Items) + 1;
  if sgPatients.RowCount < 2 then sgPatients.RowCount := 2;
  for I := 0 to High(Items) do
  begin
    sgPatients.Cells[0, I + 1] := Items[I].Id;
    sgPatients.Cells[1, I + 1] := Items[I].Name;
    sgPatients.Cells[2, I + 1] := Items[I].Species + ' - ' + Items[I].Breed;
    sgPatients.Cells[3, I + 1] := Items[I].OwnerName;
    sgPatients.Cells[4, I + 1] := Items[I].OwnerPhone;
    sgPatients.Cells[5, I + 1] := Items[I].MicrochipNumber;
  end;
end;

procedure TfrmMain.LoadTicketsGrid;
var
  ErrMsg: string;
  I: Integer;
begin
  sgTickets.ColCount := 6;
  sgTickets.Cells[0, 0] := 'شناسه';
  sgTickets.Cells[1, 0] := 'عنوان تیکت';
  sgTickets.Cells[2, 0] := 'بخش';
  sgTickets.Cells[3, 0] := 'مسئول';
  sgTickets.Cells[4, 0] := 'اولویت';
  sgTickets.Cells[5, 0] := 'وضعیت';

  if not FTicketService.FetchTickets(FTickets, ErrMsg) then
  begin
    sbMain.SimpleText := 'خطا در دریافت تیکت‌ها: ' + ErrMsg;
    Exit;
  end;

  sgTickets.RowCount := Length(FTickets) + 1;
  if sgTickets.RowCount < 2 then sgTickets.RowCount := 2;
  for I := 0 to High(FTickets) do
  begin
    sgTickets.Cells[0, I + 1] := FTickets[I].Id;
    sgTickets.Cells[1, I + 1] := FTickets[I].Title;
    sgTickets.Cells[2, I + 1] := FTickets[I].Department;
    sgTickets.Cells[3, I + 1] := FTickets[I].AssigneeName;
    sgTickets.Cells[4, I + 1] := FTickets[I].Priority;
    sgTickets.Cells[5, I + 1] := FTickets[I].Status;
  end;
end;

procedure TfrmMain.LoadInvoicesGrid;
var
  ErrMsg: string;
  I: Integer;
begin
  sgInvoices.ColCount := 6;
  sgInvoices.Cells[0, 0] := 'شناسه';
  sgInvoices.Cells[1, 0] := 'شماره فاکتور';
  sgInvoices.Cells[2, 0] := 'مشتری';
  sgInvoices.Cells[3, 0] := 'نام بیمار';
  sgInvoices.Cells[4, 0] := 'مبلغ نهایی';
  sgInvoices.Cells[5, 0] := 'وضعیت پرداخت';

  if not FAccountingService.FetchInvoices(FInvoices, ErrMsg) then
  begin
    sbMain.SimpleText := 'خطا در دریافت فاکتورها: ' + ErrMsg;
    Exit;
  end;

  sgInvoices.RowCount := Length(FInvoices) + 1;
  if sgInvoices.RowCount < 2 then sgInvoices.RowCount := 2;
  for I := 0 to High(FInvoices) do
  begin
    sgInvoices.Cells[0, I + 1] := FInvoices[I].Id;
    sgInvoices.Cells[1, I + 1] := FInvoices[I].InvoiceNumber;
    sgInvoices.Cells[2, I + 1] := FInvoices[I].CustomerName;
    sgInvoices.Cells[3, I + 1] := FInvoices[I].SubjectName;
    sgInvoices.Cells[4, I + 1] := FormatFloat('#,##0', FInvoices[I].FinalTotal);
    sgInvoices.Cells[5, I + 1] := FInvoices[I].PaymentStatus;
  end;
end;

procedure TfrmMain.LoadBaleAndSms;
var
  InfoTxt, SmsTxt, ErrMsg: string;
begin
  if FBaleService.FetchBaleBotSnapshot(InfoTxt, ErrMsg) then
    memoBaleInfo.Lines.Text := InfoTxt
  else
    memoBaleInfo.Lines.Text := 'خطای دریافت اطلاعات بله: ' + ErrMsg;

  if FBaleService.FetchSmsStatus(SmsTxt, ErrMsg) then
    lblSmsStatus.Caption := SmsTxt
  else
    lblSmsStatus.Caption := 'خطای وضعیت پیامک: ' + ErrMsg;
end;

procedure TfrmMain.btnRefreshAllClick(Sender: TObject);
begin
  LoadPatientsGrid;
  LoadTicketsGrid;
  LoadInvoicesGrid;
  LoadBaleAndSms;
  sbMain.SimpleText := 'به‌روزرسانی کامل داده‌ها از بک‌اند انجام شد.';
end;

procedure TfrmMain.btnLogoutClick(Sender: TObject);
begin
  Close;
end;

procedure TfrmMain.btnCreateTicketClick(Sender: TObject);
var
  DeptStr, PrioStr, ErrMsg: string;
begin
  if (Trim(edtTicketTitle.Text) = '') or (Trim(edtTicketAssignee.Text) = '') then
  begin
    MessageDlg('عنوان تیکت و نام کاربری مسئول الزامی است.', mtWarning, [mbOK], 0);
    Exit;
  end;

  DeptStr := cmbTicketDept.Text;
  PrioStr := cmbTicketPriority.Text;
  if FTicketService.CreateTicket(edtTicketTitle.Text, '', DeptStr,
    edtTicketAssignee.Text, PrioStr, ErrMsg) then
  begin
    edtTicketTitle.Clear;
    LoadTicketsGrid;
    sbMain.SimpleText := 'تیکت جدید ثبت و ارجاع داده شد.';
  end
  else
    MessageDlg('خطا در ثبت تیکت: ' + ErrMsg, mtError, [mbOK], 0);
end;

procedure TfrmMain.btnCompleteTicketClick(Sender: TObject);
var
  RowIdx: Integer;
  TicketId, ErrMsg: string;
begin
  RowIdx := sgTickets.Row;
  if (RowIdx <= 0) or (RowIdx > Length(FTickets)) then Exit;
  TicketId := FTickets[RowIdx - 1].Id;
  if FTicketService.UpdateTicketStatus(TicketId, 'completed', 'تایید از کلاینت دلفی VCL', ErrMsg) then
  begin
    LoadTicketsGrid;
    sbMain.SimpleText := 'وضعیت تیکت به تکمیل‌شده تغییر یافت.';
  end
  else
    MessageDlg('خطا در بروزرسانی تیکت: ' + ErrMsg, mtError, [mbOK], 0);
end;

procedure TfrmMain.btnSettleInvoiceClick(Sender: TObject);
var
  RowIdx: Integer;
  InvId, PayMethod, ErrMsg: string;
begin
  RowIdx := sgInvoices.Row;
  if (RowIdx <= 0) or (RowIdx > Length(FInvoices)) then Exit;
  InvId := FInvoices[RowIdx - 1].Id;
  PayMethod := cmbPayMethod.Text;

  if FAccountingService.SettleInvoice(InvId, PayMethod, FAuthService.Session.DisplayName,
    chkAutoParsian.Checked, ErrMsg) then
  begin
    LoadInvoicesGrid;
    sbMain.SimpleText := 'فاکتور تسویه شد و در صورت فعال‌بودن، خروجی پارسیان صادر گردید.';
  end
  else
    MessageDlg('خطا در تسویه فاکتور: ' + ErrMsg, mtError, [mbOK], 0);
end;

procedure TfrmMain.btnViewVoucherClick(Sender: TObject);
var
  RowIdx, I: Integer;
  InvId, ErrMsg: string;
  Voucher: TBaseAccountingVoucher;
begin
  RowIdx := sgInvoices.Row;
  if (RowIdx <= 0) or (RowIdx > Length(FInvoices)) then Exit;
  InvId := FInvoices[RowIdx - 1].Id;

  if FAccountingService.FetchDoubleEntryVoucher(InvId, Voucher, ErrMsg) then
  begin
    memoVoucher.Lines.Clear;
    memoVoucher.Lines.Add(Format('سند دوبل: %s | تراز: %s',
      [Voucher.VoucherId, BoolToStr(Voucher.IsBalanced, True)]));
    for I := 0 to High(Voucher.Lines) do
      memoVoucher.Lines.Add(Format('%d) [%s] %s | بدهکار: %.0n | بستانکار: %.0n — %s',
        [Voucher.Lines[I].RowNo, Voucher.Lines[I].AccountCode, Voucher.Lines[I].AccountTitle,
         Voucher.Lines[I].Debit, Voucher.Lines[I].Credit, Voucher.Lines[I].Description]));
  end
  else
    MessageDlg('خطا در دریافت سند دوبل: ' + ErrMsg, mtError, [mbOK], 0);
end;

procedure TfrmMain.btnFetchBaleInfoClick(Sender: TObject);
begin
  LoadBaleAndSms;
end;

procedure TfrmMain.btnSendQuickSmsClick(Sender: TObject);
var
  ErrMsg: string;
begin
  if (Trim(edtSmsRecipient.Text) = '') or (Trim(memoSmsBody.Text) = '') then
  begin
    MessageDlg('شماره گیرنده و متن پیامک الزامی است.', mtWarning, [mbOK], 0);
    Exit;
  end;
  if FBaleService.SendQuickSms(edtSmsRecipient.Text, memoSmsBody.Text, ErrMsg) then
  begin
    memoSmsBody.Clear;
    sbMain.SimpleText := 'پیامک از طریق درگاه IPPanel ارسال شد.';
  end
  else
    MessageDlg('خطا در ارسال پیامک: ' + ErrMsg, mtError, [mbOK], 0);
end;

procedure TfrmMain.btnSaveSettingsClick(Sender: TObject);
var
  HealthTxt: string;
begin
  FConfig.BaseUrl := Trim(edtSettingsBaseUrl.Text);
  FConfig.DataSnapPrefix := Trim(edtSettingsDataSnap.Text);
  FConfig.Brand.NeshanMapUrl := Trim(edtSettingsNeshan.Text);
  FClient.ApplyConfig(FConfig);
  SaveMehreganClientConfig(FConfig);

  if FClient.CheckBackendHealth(HealthTxt) then
    sbMain.SimpleText := 'تنظیمات ذخیره و ارتباط برقرار شد: ' + HealthTxt
  else
    sbMain.SimpleText := 'تنظیمات ذخیره شد اما بک‌اند پاسخ نداد: ' + HealthTxt;
end;

end.
