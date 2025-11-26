import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';

import { AddNoteToBudgetCommand } from './add-note.command';

export interface IcommandHandler<TCommand> {
    execute(command: TCommand): Promise<AddNoteToBudgetResult>;
}

/**
 * Repository interface for adding notes.
 * The actual repository implementation is injected by the runtime.
 */
export interface BudgetNotesRepository {
  addNote: (
    budgetId: string,
    note: {
      content: string;
      createdBy: string;
      createdAt: Date;
    }
  ) => Promise<string>;
}

/**
 * Result returned after adding a note
 */
export interface AddNoteToBudgetResult {
  success: boolean;
  noteId: string;
}

/**
 * Handler for AddNoteToBudgetCommand
 */
export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  /**
   * Executes the command.
   * - Validates input
   * - Retrieves the repository via DI toolkit
   * - Writes the note
   * - Returns result
   */
  public async execute(
    command: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> {
    const { budgetId, content, createdBy, createdAt } = command;
    tools.Logger.log(() => `[Add Note to Budget].execute: budget id ${budgetId}`);

    // BASIC VALIDATION
    if (!budgetId || budgetId.trim() === '') {
      throw new Error('Budget ID is required.');
    }

    if (!content || content.trim() === '') {
      throw new Error('Note content cannot be empty.');
    }

    if (!createdBy || createdBy.trim() === '') {
      throw new Error('createdBy is required.');
    }

    // ACCESS REPOSITORY
    const repository = this.getRepository<BudgetNotesRepository>(context);

    // SAVE THE NOTE
    const noteId = await repository.addNote(budgetId, {
      content,
      createdBy,
      createdAt,
    });

    return {
      success: true,
      noteId,
    };
  }
}
