unit UCoreAccountingEngine;

{******************************************************************************
  Mother Class: TBaseAccountingService
  Cross-project invoicing, payment settlement, and balanced Double-Entry Voucher
  viewer for Delphi VCL clients.
******************************************************************************}

interface

uses
  System.SysUtils, System.JSON,
  UCoreBaseTypes, UCoreHttpClient;

type
  TBaseAccountingService = class
  protected
    FClient: TBaseBackendClient;
    function GetInvoicesEndpoint: string; virtual;
    function GetPayEndpoint(const AInvoiceId: string): string; virtual;
    function GetVoucherEndpoint(const AInvoiceId: string): string; virtual;
  public
    constructor Create(AClient: TBaseBackendClient);
    function FetchInvoices(out AList: TArray<TBaseInvoiceItem>;
      out AErrorMsg: string): Boolean; virtual;
    function SettleInvoice(const AInvoiceId, APaymentMethod, ACashierName: string;
      AAutoExportExternal: Boolean; out AErrorMsg: string): Boolean; virtual;
    function FetchDoubleEntryVoucher(const AInvoiceId: string;
      out AVoucher: TBaseAccountingVoucher; out AErrorMsg: string): Boolean; virtual;
  end;

implementation

constructor TBaseAccountingService.Create(AClient: TBaseBackendClient);
begin
  inherited Create;
  FClient := AClient;
end;

function TBaseAccountingService.GetInvoicesEndpoint: string;
begin
  Result := '/api/invoices';
end;

function TBaseAccountingService.GetPayEndpoint(const AInvoiceId: string): string;
begin
  Result := '/api/invoices/' + AInvoiceId + '/pay';
end;

function TBaseAccountingService.GetVoucherEndpoint(const AInvoiceId: string): string;
begin
  Result := '/api/invoices/' + AInvoiceId + '/voucher';
end;

function TBaseAccountingService.FetchInvoices(out AList: TArray<TBaseInvoiceItem>;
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

  Res := FClient.GetJson(GetInvoicesEndpoint);
  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  RespObj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if not Assigned(RespObj) then
  begin
    AErrorMsg := 'پاسخ مالی نامعتبر از سرور دریافت شد.';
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
          Obj.TryGetValue<string>('invoiceNumber', AList[I].InvoiceNumber);
          Obj.TryGetValue<string>('ownerName', AList[I].CustomerName);
          Obj.TryGetValue<string>('petName', AList[I].SubjectName);
          Obj.TryGetValue<Double>('subtotal', AList[I].Subtotal);
          Obj.TryGetValue<Double>('discount', AList[I].Discount);
          Obj.TryGetValue<Double>('tax', AList[I].Tax);
          if not Obj.TryGetValue<Double>('finalTotal', AList[I].FinalTotal) then
            Obj.TryGetValue<Double>('totalAmount', AList[I].FinalTotal);
          Obj.TryGetValue<string>('paymentStatus', AList[I].PaymentStatus);
          Obj.TryGetValue<string>('paymentMethod', AList[I].PaymentMethod);
          Obj.TryGetValue<string>('date', AList[I].IssueDate);
        end;
      end;
      Result := True;
    end;
  finally
    RespObj.Free;
  end;
end;

function TBaseAccountingService.SettleInvoice(const AInvoiceId, APaymentMethod,
  ACashierName: string; AAutoExportExternal: Boolean; out AErrorMsg: string): Boolean;
var
  Body: TJSONObject;
  Res: TBaseApiResult;
begin
  Body := TJSONObject.Create;
  try
    Body.AddPair('paymentMethod', APaymentMethod);
    Body.AddPair('cashierName', ACashierName);
    Body.AddPair('autoExportParsianPreInvoice', TJSONBool.Create(AAutoExportExternal));
    Res := FClient.PatchJson(GetPayEndpoint(AInvoiceId), Body);
  finally
    Body.Free;
  end;
  Result := Res.Success;
  AErrorMsg := Res.ErrorMessage;
end;

function TBaseAccountingService.FetchDoubleEntryVoucher(const AInvoiceId: string;
  out AVoucher: TBaseAccountingVoucher; out AErrorMsg: string): Boolean;
var
  Res: TBaseApiResult;
  RespObj, DataObj, LineObj: TJSONObject;
  Arr: TJSONArray;
  I: Integer;
begin
  Result := False;
  AErrorMsg := '';
  FillChar(AVoucher, SizeOf(AVoucher), 0);

  Res := FClient.GetJson(GetVoucherEndpoint(AInvoiceId));
  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  RespObj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if not Assigned(RespObj) then Exit;
  try
    if RespObj.TryGetValue<TJSONObject>('data', DataObj) then
    begin
      DataObj.TryGetValue<string>('voucherId', AVoucher.VoucherId);
      DataObj.TryGetValue<string>('invoiceId', AVoucher.InvoiceId);
      DataObj.TryGetValue<Double>('totalDebit', AVoucher.TotalDebit);
      DataObj.TryGetValue<Double>('totalCredit', AVoucher.TotalCredit);
      DataObj.TryGetValue<Boolean>('isBalanced', AVoucher.IsBalanced);
      if DataObj.TryGetValue<TJSONArray>('lines', Arr) then
      begin
        SetLength(AVoucher.Lines, Arr.Count);
        for I := 0 to Arr.Count - 1 do
        begin
          LineObj := Arr.Items[I] as TJSONObject;
          if Assigned(LineObj) then
          begin
            LineObj.TryGetValue<Integer>('row', AVoucher.Lines[I].RowNo);
            LineObj.TryGetValue<string>('accountCode', AVoucher.Lines[I].AccountCode);
            LineObj.TryGetValue<string>('accountTitle', AVoucher.Lines[I].AccountTitle);
            LineObj.TryGetValue<string>('description', AVoucher.Lines[I].Description);
            LineObj.TryGetValue<Double>('debit', AVoucher.Lines[I].Debit);
            LineObj.TryGetValue<Double>('credit', AVoucher.Lines[I].Credit);
          end;
        end;
      end;
      Result := True;
    end;
  finally
    RespObj.Free;
  end;
end;

end.
