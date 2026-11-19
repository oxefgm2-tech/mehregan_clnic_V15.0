unit UCoreBaseTypes;

{******************************************************************************
  Mother Cross-Project Base Types (Domain-Agnostic)
  Part of the Shared Core Library — Inherited by Child applications (e.g. Mehregan)
******************************************************************************}

interface

uses
  System.SysUtils, System.Classes, System.Generics.Collections;

type
  TBackendTransportMode = (btmDelphiRest, btmDelphiDataSnap, btmNodeRest);

  TBaseTenantProfile = record
    TenantId: string;
    BrandNameFa: string;
    BrandNameEn: string;
    DomainUrl: string;
    NeshanMapUrl: string;
    Phone: string;
    EmergencyPhone: string;
  end;

  TBaseUserSession = record
    Token: string;
    Username: string;
    DisplayName: string;
    Role: string;
    Phone: string;
    MustChangePassword: Boolean;
    IsAuthenticated: Boolean;
  end;

  TBaseLivenessChallenge = record
    SessionId: string;
    TargetRole: string;
    ChallengeType: string;
    PromptFa: string;
    ExpectedDurationSec: Double;
  end;

  TBaseTicketItem = record
    Id: string;
    Title: string;
    Details: string;
    Department: string;
    AssigneeUsername: string;
    AssigneeName: string;
    Priority: string;
    Status: string;
    CreatedByName: string;
    CreatedAt: string;
  end;

  TBaseInvoiceItem = record
    Id: string;
    InvoiceNumber: string;
    CustomerName: string;
    SubjectName: string;
    Subtotal: Double;
    Discount: Double;
    Tax: Double;
    FinalTotal: Double;
    PaymentStatus: string;
    PaymentMethod: string;
    IssueDate: string;
  end;

  TBaseVoucherLine = record
    RowNo: Integer;
    AccountCode: string;
    AccountTitle: string;
    Description: string;
    Debit: Double;
    Credit: Double;
  end;

  TBaseAccountingVoucher = record
    VoucherId: string;
    InvoiceId: string;
    TotalDebit: Double;
    TotalCredit: Double;
    IsBalanced: Boolean;
    Lines: TArray<TBaseVoucherLine>;
  end;

  TBaseApiResult = record
    Success: Boolean;
    StatusCode: Integer;
    RawBody: string;
    ErrorMessage: string;
  end;

function NormalizeDigitsToLatin(const AInput: string): string;

implementation

function NormalizeDigitsToLatin(const AInput: string): string;
const
  PersianDigits: array[0..9] of Char = ('۰','۱','۲','۳','۴','۵','۶','۷','۸','۹');
  ArabicDigits: array[0..9] of Char  = ('٠','١','٢','٣','٤','٥','٦','٧','٨','٩');
var
  I, D: Integer;
  Ch: Char;
begin
  Result := AInput;
  for I := 1 to Length(Result) do
  begin
    Ch := Result[I];
    for D := 0 to 9 do
    begin
      if (Ch = PersianDigits[D]) or (Ch = ArabicDigits[D]) then
      begin
        Result[I] := Char(Ord('0') + D);
        Break;
      end;
    end;
  end;
end;

end.
