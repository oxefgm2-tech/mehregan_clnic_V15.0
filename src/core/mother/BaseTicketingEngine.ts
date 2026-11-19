import type {
  BaseAuthUserRecord,
  BaseCreateTicketInput,
  BaseTicketNotification,
  BaseTicketRecord,
  BaseTicketStatus,
} from './BaseModuleTypes.ts';

/**
 * Mother Class: BaseTicketingEngine
 * Domain-agnostic ticketing, task delegation, workflow transitions, SLA filtering,
 * and assignee notifications. Child projects override departments and notification messages.
 */
export abstract class BaseTicketingEngine {
  protected defaultDepartment: string;
  protected allowedStatuses: BaseTicketStatus[];

  constructor(defaultDepartment: string = 'general', allowedStatuses?: BaseTicketStatus[]) {
    this.defaultDepartment = defaultDepartment;
    this.allowedStatuses = allowedStatuses || ['open', 'in_progress', 'completed', 'cancelled'];
  }

  public getAllowedStatuses(): BaseTicketStatus[] {
    return [...this.allowedStatuses];
  }

  public isValidStatusTransition(nextStatus: string): boolean {
    return this.allowedStatuses.includes(nextStatus as BaseTicketStatus);
  }

  public queryTickets(
    allTickets: BaseTicketRecord[],
    currentUser: Pick<BaseAuthUserRecord, 'username' | 'role'>,
    isManager: boolean,
    filters: { username?: string; status?: string; department?: string; priority?: string }
  ): BaseTicketRecord[] {
    let data = Array.isArray(allTickets) ? [...allTickets] : [];
    if (!isManager) {
      data = data.filter((t) => t.assigneeUsername === currentUser.username);
    } else if (filters.username) {
      data = data.filter((t) => t.assigneeUsername === filters.username);
    }
    if (filters.status) {
      data = data.filter((t) => t.status === filters.status);
    }
    if (filters.department) {
      data = data.filter((t) => t.department === filters.department);
    }
    if (filters.priority) {
      data = data.filter((t) => t.priority === filters.priority);
    }
    return data;
  }

  public createTicketRecord(
    input: BaseCreateTicketInput,
    creator: Pick<BaseAuthUserRecord, 'username' | 'name'>,
    assignee: Pick<BaseAuthUserRecord, 'username' | 'name' | 'role'>
  ): BaseTicketRecord {
    const nowIso = new Date().toISOString();
    return {
      id: input.id || `task-${Date.now()}`,
      title: String(input.title).trim(),
      details: input.details || '',
      department: input.department || this.defaultDepartment,
      assigneeUsername: assignee.username,
      assigneeName: assignee.name,
      assigneeRole: assignee.role,
      priority: input.priority || 'medium',
      status: 'open',
      dueDate: input.dueDate || '',
      createdBy: creator.username,
      createdByName: creator.name,
      createdAt: nowIso,
      updatedAt: nowIso,
      updates: [],
    };
  }

  public buildAssignmentNotification(
    ticket: BaseTicketRecord,
    creator: Pick<BaseAuthUserRecord, 'name'>,
    assigneeRole: string
  ): BaseTicketNotification {
    return {
      id: `notif-${Date.now()}`,
      title: this.formatNotificationTitle(ticket),
      message: this.formatNotificationBody(ticket, creator),
      type: 'task',
      targetRole: assigneeRole,
      createdAt: new Date().toISOString(),
      isRead: false,
      requiresAction: true,
      actionStatus: 'pending',
      relatedEntityId: ticket.id,
    };
  }

  public applyTicketUpdate(
    ticket: BaseTicketRecord,
    patch: Partial<BaseTicketRecord> & { note?: string },
    actor: Pick<BaseAuthUserRecord, 'username' | 'name'>
  ): BaseTicketRecord {
    const updatedAt = new Date().toISOString();
    Object.assign(ticket, patch, { updatedAt });
    if (!Array.isArray(ticket.updates)) {
      ticket.updates = [];
    }
    if (patch.status || patch.note) {
      ticket.updates.push({
        status: patch.status || ticket.status,
        at: updatedAt,
        by: actor.username,
        byName: actor.name,
        ...(patch.note ? { note: patch.note } : {}),
      });
    }
    return ticket;
  }

  protected formatNotificationTitle(_ticket: BaseTicketRecord): string {
    return 'واگذاری تیکت / ماموریت جدید';
  }

  protected formatNotificationBody(
    ticket: BaseTicketRecord,
    creator: Pick<BaseAuthUserRecord, 'name'>
  ): string {
    return `تیکت "${ticket.title}" توسط ${creator.name} به شما ارجاع گردید.`;
  }
}
