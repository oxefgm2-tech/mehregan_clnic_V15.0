object frmLogin: TfrmLogin
  Left = 0
  Top = 0
  BiDiMode = bdRightToLeft
  BorderStyle = bsDialog
  Caption = 'ورود به سامانه کلینیک اختصاصی حیوانات خانگی مهرگان (دلفی VCL)'
  ClientHeight = 520
  ClientWidth = 540
  Color = clWhite
  Font.Charset = ARABIC_CHARSET
  Font.Color = clWindowText
  Font.Height = -13
  Font.Name = 'Tahoma'
  Font.Style = []
  ParentBiDiMode = False
  Position = poScreenCenter
  OnCreate = FormCreate
  OnDestroy = FormDestroy
  TextHeight = 16
  object pnlHeader: TPanel
    Left = 0
    Top = 0
    Width = 540
    Height = 76
    Align = alTop
    BevelOuter = bvNone
    Color = 2005804
    ParentBackground = False
    TabOrder = 0
    object lblClinicTitle: TLabel
      Left = 16
      Top = 14
      Width = 508
      Height = 23
      Alignment = taCenter
      AutoSize = False
      Caption = 'کلینیک اختصاصی حیوانات خانگی مهرگان'
      Font.Charset = ARABIC_CHARSET
      Font.Color = clWhite
      Font.Height = -18
      Font.Name = 'Tahoma'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object lblSubtitle: TLabel
      Left = 16
      Top = 44
      Width = 508
      Height = 18
      Alignment = taCenter
      AutoSize = False
      Caption = 'کلاینت ویندوزی VCL (معماری مادر و فرزند | متصل به بک‌اند دلفی)'
      Font.Charset = ARABIC_CHARSET
      Font.Color = clMoneyGreen
      Font.Height = -11
      Font.Name = 'Tahoma'
      Font.Style = []
      ParentFont = False
    end
  end
  object pnlCard: TPanel
    Left = 20
    Top = 92
    Width = 500
    Height = 376
    BevelOuter = bvSingle
    Color = 16448250
    ParentBackground = False
    TabOrder = 1
    object lblRoleRoute: TLabel
      Left = 365
      Top = 18
      Width = 115
      Height = 16
      Caption = 'مسیر احراز هویت:'
    end
    object lblChallengeBox: TLabel
      Left = 20
      Top = 86
      Width = 460
      Height = 36
      AutoSize = False
      Caption = 'چالش Active Liveness برای پرسنل/سرپرست/پت یا ورود رمز جایگزین فعال است.'
      Font.Charset = ARABIC_CHARSET
      Font.Color = clTeal
      Font.Height = -11
      Font.Name = 'Tahoma'
      Font.Style = []
      ParentFont = False
      WordWrap = True
    end
    object lblUsername: TLabel
      Left = 365
      Top = 136
      Width = 115
      Height = 16
      Caption = 'نام کاربری / موبایل:'
    end
    object lblPassword: TLabel
      Left = 365
      Top = 178
      Width = 115
      Height = 16
      Caption = 'رمز عبور (جایگزین):'
    end
    object lblBackendUrl: TLabel
      Left = 365
      Top = 224
      Width = 115
      Height = 16
      Caption = 'آدرس بک‌اند دلفی:'
    end
    object cmbAuthRoute: TComboBox
      Left = 180
      Top = 14
      Width = 175
      Height = 24
      Style = csDropDownList
      TabOrder = 0
      Items.Strings = (
        'کادر درمان و پرسنل (Staff)'
        'سرپرست حیوان خانگی (Guardian)'
        'احراز بیومتریک پت (Pet)')
    end
    object btnLivenessChallenge: TButton
      Left = 20
      Top = 48
      Width = 460
      Height = 30
      Caption = 'دریافت چالش Active Liveness از سرور'
      TabOrder = 1
      OnClick = btnLivenessChallengeClick
    end
    object edtUsername: TEdit
      Left = 20
      Top = 132
      Width = 335
      Height = 24
      TabOrder = 2
    end
    object edtPassword: TEdit
      Left = 20
      Top = 174
      Width = 335
      Height = 24
      PasswordChar = '*'
      TabOrder = 3
    end
    object edtBackendUrl: TEdit
      Left = 145
      Top = 220
      Width = 210
      Height = 24
      BiDiMode = bdLeftToRight
      ParentBiDiMode = False
      TabOrder = 4
      Text = 'http://127.0.0.1:8080'
    end
    object cmbBackendMode: TComboBox
      Left = 20
      Top = 220
      Width = 118
      Height = 24
      Style = csDropDownList
      TabOrder = 5
      Items.Strings = (
        'Delphi REST'
        'Delphi DataSnap'
        'Clinic Node REST')
    end
    object btnTestBackend: TButton
      Left = 20
      Top = 264
      Width = 220
      Height = 36
      Caption = 'تست اتصال به بک‌اند دلفی'
      TabOrder = 6
      OnClick = btnTestBackendClick
    end
    object btnLogin: TButton
      Left = 250
      Top = 264
      Width = 230
      Height = 36
      Caption = 'ورود به پنل مدیریت کلینیک'
      Default = True
      Font.Charset = ARABIC_CHARSET
      Font.Color = clWindowText
      Font.Height = -13
      Font.Name = 'Tahoma'
      Font.Style = [fsBold]
      ParentFont = False
      TabOrder = 7
      OnClick = btnLoginClick
    end
    object lblStatus: TLabel
      Left = 20
      Top = 314
      Width = 460
      Height = 46
      AutoSize = False
      Caption = 'آماده اتصال به بک‌اند...'
      WordWrap = True
    end
  end
end
