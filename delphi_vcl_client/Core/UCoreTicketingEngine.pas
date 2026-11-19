unit UCoreTicketingEngine;

{******************************************************************************
  Mother Class: TBaseTicketingService
  Cross-project Ticketing & Task Delegation engine for Delphi VCL.
******************************************************************************}

interface

uses
  System.SysUtils, System.JSON, System.Generics.Collections,
  UCoreBaseTypes, UCoreHttpClient;

type
  TBaseTicketingService = class
  protected
    FClient: TBaseBackendClient;
    function GetTicketsEndpoint: string; virtual;
  public
    constructor Create(AClient: TBaseBackendClient);
    function FetchTickets(out AList: TArray<TBaseTicketItem>;
      out AErrorMsg: string; const AStatusFilter: string = ''): Boolean; virtual;
    function CreateTicket(const ATitle, ADetails, ADepartment, AAssigneeUsername,
      APriority: string; out AErrorMsg: string): Boolean; virtual;
    function UpdateTicketStatus(const ATicketId, ANextStatus, ANote: string;
      out AErrorMsg: string): Boolean; virtual;
  end;

implementation

constructor TBaseTicketingService.Create(AClient: TBaseBackendClient);
begin
  inherited Create;
  FClient := AClient;
end;

function TBaseTicketingService.GetTicketsEndpoint: string;
begin
  Result := '/api/tasks';
end;

function TBaseTicketingService.FetchTickets(out AList: TArray<TBaseTicketItem>;
  out AErrorMsg: string; const AStatusFilter: string): Boolean;
var
  Path: string;
  Res: TBaseApiResult;
  RespObj, Obj: TJSONObject;
  Arr: TJSONArray;
  I: Integer;
begin
  Result := False;
  AErrorMsg := '';
  SetLength(AList, 0);

  Path := GetTicketsEndpoint;
  if AStatusFilter <> '' then
    Path := Path + '?status=' + AStatusFilter;

  Res := FClient.GetJson(Path);
  if not Res.Success then
  begin
    AErrorMsg := Res.ErrorMessage;
    Exit;
  end;

  RespObj := TJSONObject.ParseJSONValue(Res.RawBody) as TJSONObject;
  if not Assigned(RespObj) then
  begin
    AErrorMsg := 'پاسخ JSON لیست تیکت‌ها معتبر نیست.';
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
          Obj.TryGetValue<string>('title', AList[I].Title);
          Obj.TryGetValue<string>('details', AList[I].Details);
          Obj.TryGetValue<string>('department', AList[I].Department);
          Obj.TryGetValue<string>('assigneeUsername', AList[I].AssigneeUsername);
          Obj.TryGetValue<string>('assigneeName', AList[I].AssigneeName);
          Obj.TryGetValue<string>('priority', AList[I].Priority);
          Obj.TryGetValue<string>('status', AList[I].Status);
          Obj.TryGetValue<string>('createdByName', AList[I].CreatedByName);
          Obj.TryGetValue<string>('createdAt', AList[I].CreatedAt);
        end;
      end;
      Result := True;
    end;
  finally
    RespObj.Free;
  end;
end;

function TBaseTicketingService.CreateTicket(const ATitle, ADetails, ADepartment,
  AAssigneeUsername, APriority: string; out AErrorMsg: string): Boolean;
var
  Body: TJSONObject;
  Res: TBaseApiResult;
begin
  Body := TJSONObject.Create;
  try
    Body.AddPair('title', Trim(ATitle));
    Body.AddPair('details', Trim(ADetails));
    Body.AddPair('department', ADepartment);
    Body.AddPair('assigneeUsername', Trim(AAssigneeUsername));
    Body.AddPair('priority', APriority);
    Res := FClient.PostJson(GetTicketsEndpoint, Body);
  finally
    Body.Free;
  end;
  Result := Res.Success;
  AErrorMsg := Res.ErrorMessage;
end;

function TBaseTicketingService.UpdateTicketStatus(const ATicketId, ANextStatus,
  ANote: string; out AErrorMsg: string): Boolean;
var
  Body: TJSONObject;
  Res: TBaseApiResult;
begin
  Body := TJSONObject.Create;
  try
    Body.AddPair('status', ANextStatus);
    if Trim(ANote) <> '' then
      Body.AddPair('note', Trim(ANote));
    Res := FClient.PatchJson(GetTicketsEndpoint + '/' + ATicketId, Body);
  finally
    Body.Free;
  end;
  Result := Res.Success;
  AErrorMsg := Res.ErrorMessage;
end;

end.
