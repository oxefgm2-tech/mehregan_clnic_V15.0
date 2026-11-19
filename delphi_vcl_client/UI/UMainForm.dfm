object frmMain: TfrmMain
  Left = 0
  Top = 0
  BiDiMode = bdRightToLeft
  Caption = 'میزکار جامع کلینیک اختصاصی حیوانات خانگی مهرگان (Delphi VCL)'
  ClientHeight = 640
  ClientWidth = 1040
  Color = clBtnFace
  Font.Charset = ARABIC_CHARSET
  Font.Color = clWindowText
  Font.Height = -12
  Font.Name = 'Tahoma'
  Font.Style = []
  ParentBiDiMode = False
  Position = poScreenCenter
  OnDestroy = FormDestroy
  TextHeight = 14
  object pnlTopBar: TPanel
    Left = 0
    Top = 0
    Width = 1040
    Height = 52
    Align = alTop
    BevelOuter = bvNone
    Color = 2005804
    ParentBackground = False
    TabOrder = 0
    object lblUserWelcome: TLabel
      Left = 240
      Top = 16
      Width = 780
      Height = 20
      AutoSize = False
      Caption = 'کاربر فعال کلینیک مهرگان'
      Font.Charset = ARABIC_CHARSET
      Font.Color = clWhite
      Font.Height = -13
      Font.Name = 'Tahoma'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object btnRefreshAll: TButton
      Left = 120
      Top = 10
      Width = 108
      Height = 32
      Caption = 'به‌روزرسانی کل داده‌ها'
      TabOrder = 0
      OnClick = btnRefreshAllClick
    end
    object btnLogout: TButton
      Left = 12
      Top = 10
      Width = 96
      Height = 32
      Caption = 'خروج امن'
      TabOrder = 1
      OnClick = btnLogoutClick
    end
  end
  object pcMain: TPageControl
    Left = 0
    Top = 52
    Width = 1040
    Height = 564
    ActivePage = tsPatients
    Align = alClient
    TabOrder = 1
    object tsPatients: TTabSheet
      Caption = '۱. بیماران و پذیرش بالینی'
      object sgPatients: TStringGrid
        Left = 0
        Top = 0
        Width = 1032
        Height = 534
        Align = alClient
        DefaultColWidth = 160
        FixedCols = 0
        Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRowSelect]
        TabOrder = 0
      end
    end
    object tsTicketing: TTabSheet
      Caption = '۲. تیکت‌گذاری جامع و وظایف'
      ImageIndex = 1
      object pnlTicketsTop: TPanel
        Left = 0
        Top = 0
        Width = 1032
        Height = 58
        Align = alTop
        TabOrder = 0
        object edtTicketTitle: TEdit
          Left = 690
          Top = 16
          Width = 320
          Height = 22
          TabOrder = 0
          TextHint = 'عنوان تیکت یا دستور کار...'
        end
        object edtTicketAssignee: TEdit
          Left = 510
          Top = 16
          Width = 165
          Height = 22
          TabOrder = 1
          Text = 'doctor.mehregan'
          TextHint = 'نام کاربری مسئول'
        end
        object cmbTicketDept: TComboBox
          Left = 365
          Top = 16
          Width = 135
          Height = 22
          Style = csDropDownList
          TabOrder = 2
          Items.Strings = (
            'clinical'
            'surgery'
            'reception'
            'grooming'
            'petshop'
            'accounting')
        end
        object cmbTicketPriority: TComboBox
          Left = 240
          Top = 16
          Width = 115
          Height = 22
          Style = csDropDownList
          TabOrder = 3
          Items.Strings = (
            'low'
            'medium'
            'high'
            'urgent')
        end
        object btnCreateTicket: TButton
          Left = 16
          Top = 12
          Width = 205
          Height = 32
          Caption = 'ثبت و ارجاع تیکت جدید'
          TabOrder = 4
          OnClick = btnCreateTicketClick
        end
      end
      object sgTickets: TStringGrid
        Left = 0
        Top = 58
        Width = 1032
        Height = 426
        Align = alClient
        DefaultColWidth = 165
        FixedCols = 0
        Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRowSelect]
        TabOrder = 1
      end
      object pnlTicketsBottom: TPanel
        Left = 0
        Top = 484
        Width = 1032
        Height = 50
        Align = alBottom
        TabOrder = 2
        object btnCompleteTicket: TButton
          Left = 16
          Top = 9
          Width = 220
          Height = 32
          Caption = 'تغییر وضعیت ردیف انتخابی به تکمیل‌شده'
          TabOrder = 0
          OnClick = btnCompleteTicketClick
        end
      end
    end
    object tsAccounting: TTabSheet
      Caption = '۳. حسابداری، صندوق و سند دوبل'
      ImageIndex = 2
      object sgInvoices: TStringGrid
        Left = 0
        Top = 0
        Width = 1032
        Height = 300
        Align = alTop
        DefaultColWidth = 165
        FixedCols = 0
        Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRowSelect]
        TabOrder = 0
      end
      object pnlAccountingActions: TPanel
        Left = 0
        Top = 300
        Width = 1032
        Height = 54
        Align = alTop
        TabOrder = 1
        object cmbPayMethod: TComboBox
          Left = 860
          Top = 15
          Width = 150
          Height = 22
          Style = csDropDownList
          TabOrder = 0
          Items.Strings = (
            'cash'
            'pos'
            'card_to_card'
            'online')
        end
        object chkAutoParsian: TCheckBox
          Left = 620
          Top = 17
          Width = 225
          Height = 17
          Caption = 'صدور خودکار پیش‌فاکتور پارسیان ۱۴۰۵'
          Checked = True
          State = cbChecked
          TabOrder = 1
        end
        object btnSettleInvoice: TButton
          Left = 395
          Top = 11
          Width = 200
          Height = 32
          Caption = 'تسویه فاکتور انتخابی'
          TabOrder = 2
          OnClick = btnSettleInvoiceClick
        end
        object btnViewVoucher: TButton
          Left = 165
          Top = 11
          Width = 215
          Height = 32
          Caption = 'مشاهده سند حسابداری دوبل'
          TabOrder = 3
          OnClick = btnViewVoucherClick
        end
      end
      object memoVoucher: TMemo
        Left = 0
        Top = 354
        Width = 1032
        Height = 180
        Align = alClient
        ReadOnly = True
        ScrollBars = ssVertical
        TabOrder = 2
      end
    end
    object tsBaleSms: TTabSheet
      Caption = '۴. بازوی پیام‌رسان بله و پیامک'
      ImageIndex = 3
      object pnlBaleLeft: TPanel
        Left = 0
        Top = 0
        Width = 510
        Height = 534
        Align = alLeft
        TabOrder = 0
        object btnFetchBaleInfo: TButton
          Left = 16
          Top = 16
          Width = 478
          Height = 34
          Caption = 'دریافت وضعیت بازوی پیام‌رسان بله و لینک نشان'
          TabOrder = 0
          OnClick = btnFetchBaleInfoClick
        end
        object memoBaleInfo: TMemo
          Left = 16
          Top = 64
          Width = 478
          Height = 450
          ReadOnly = True
          ScrollBars = ssVertical
          TabOrder = 1
        end
      end
      object pnlSmsRight: TPanel
        Left = 510
        Top = 0
        Width = 522
        Height = 534
        Align = alClient
        TabOrder = 1
        object lblSmsStatus: TLabel
          Left = 16
          Top = 16
          Width = 490
          Height = 36
          AutoSize = False
          Caption = 'وضعیت درگاه پیامک IPPanel در حال بررسی...'
          WordWrap = True
        end
        object edtSmsRecipient: TEdit
          Left = 16
          Top = 68
          Width = 490
          Height = 22
          TabOrder = 0
          TextHint = 'شماره موبایل گیرنده (مثلاً 09133115509)'
        end
        object memoSmsBody: TMemo
          Left = 16
          Top = 104
          Width = 490
          Height = 160
          TabOrder = 1
        end
        object btnSendQuickSms: TButton
          Left = 16
          Top = 280
          Width = 490
          Height = 36
          Caption = 'ارسال پیامک فوری از طریق درگاه IPPanel'
          TabOrder = 2
          OnClick = btnSendQuickSmsClick
        end
      end
    end
    object tsSettings: TTabSheet
      Caption = '۵. اتصال به بک‌اند دلفی'
      ImageIndex = 4
      object lblSettingsBaseUrl: TLabel
        Left = 790
        Top = 36
        Width = 190
        Height = 14
        Caption = 'آدرس پایه سرور بک‌اند دلفی:'
      end
      object lblSettingsDataSnap: TLabel
        Left = 790
        Top = 82
        Width = 190
        Height = 14
        Caption = 'پیشوند DataSnap (اختیاری):'
      end
      object lblSettingsNeshan: TLabel
        Left = 790
        Top = 128
        Width = 190
        Height = 14
        Caption = 'لینک دقیق نقشه نشان کلینیک:'
      end
      object edtSettingsBaseUrl: TEdit
        Left = 240
        Top = 32
        Width = 520
        Height = 22
        BiDiMode = bdLeftToRight
        ParentBiDiMode = False
        TabOrder = 0
      end
      object edtSettingsDataSnap: TEdit
        Left = 240
        Top = 78
        Width = 520
        Height = 22
        BiDiMode = bdLeftToRight
        ParentBiDiMode = False
        TabOrder = 1
      end
      object edtSettingsNeshan: TEdit
        Left = 240
        Top = 124
        Width = 520
        Height = 22
        BiDiMode = bdLeftToRight
        ParentBiDiMode = False
        TabOrder = 2
      end
      object btnSaveSettings: TButton
        Left = 240
        Top = 176
        Width = 520
        Height = 38
        Caption = 'ذخیره تنظیمات در mehregan_client.ini و تست سلامت اتصال'
        TabOrder = 3
        OnClick = btnSaveSettingsClick
      end
    end
  end
  object sbMain: TStatusBar
    Left = 0
    Top = 616
    Width = 1040
    Height = 24
    Panels = <>
    SimplePanel = True
    SimpleText = 'آماده'
  end
end
