import { Component, OnInit, ChangeDetectionStrategy, input, output, inject, WritableSignal, Signal, signal, computed, Inject, Injector } from '@angular/core';
import { NotesSheetAnimations } from './notes-sheet.animations';
import { User } from 'src/app/core/store/user/user.model';
import { AuthStore } from 'src/app/core/store/auth/auth.store';
import { BatchWriteService, BATCH_WRITE_SERVICE } from 'src/app/core/store/batch-write.service';
import { LongTermGoal } from 'src/app/core/store/long-term-goal/long-term-goal.model';
import { QuarterlyGoal } from 'src/app/core/store/quarterly-goal/quarterly-goal.model';
import { LongTermGoalStore } from 'src/app/core/store/long-term-goal/long-term-goal.store';
import { QuarterlyGoalStore } from 'src/app/core/store/quarterly-goal/quarterly-goal.store';


@Component({
  selector: 'app-notes-sheet',
  templateUrl: './notes-sheet.component.html',
  styleUrls: ['./notes-sheet.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: NotesSheetAnimations,
  standalone: true,
  imports: [
  ],
})
export class NotesSheetComponent implements OnInit {
  readonly authStore = inject(AuthStore);
  readonly longTermGoalStore = inject(LongTermGoalStore);
  readonly quarterlyGoalStore = inject(QuarterlyGoalStore);


  // --------------- INPUTS AND OUTPUTS ------------------

  goal: Signal<LongTermGoal | QuarterlyGoal> = input.required<LongTermGoal | QuarterlyGoal>();

  /** The current signed in user. */
  currentUser: Signal<User> = this.authStore.user;

  // --------------- LOCAL UI STATE ----------------------

  /** Loading icon. */
  loading: WritableSignal<boolean> = signal(false);

  // --------------- COMPUTED DATA -----------------------

  isLongTermGoal(goal: LongTermGoal | QuarterlyGoal): goal is LongTermGoal {
    return 'oneYear' in goal;
  } //as in other .ts files for notes-sheet, this is a type guard that filters for LongTermGoal or not  using properties specific to LongTermGoals

  overallNotes: Signal<string> = computed(() => {
    const currentGoal = this.goal();
    return this.isLongTermGoal(currentGoal) ? (currentGoal.longTermGoalNotes ?? '') : (currentGoal.notes ?? '');
  });

  // TODO (2/5): add computed signals for oneYearNotes, fiveYearNotes, oneYear, and fiveYear from goal()
  // --------------- EVENT HANDLING ----------------------

  /* When the notes have been updated with new information, save it back to the shared LongTermGoal / QuarterlyGoal attributes (whichever apply) */

  // TODO (2/5): accept an optional field parameter in onSaveNotes to update longTermGoalNotes, oneYearNotes, or fiveYearNotes
  async onSaveNotes(updatedNotes: string): Promise<void> {
    const currentGoal = this.goal();


    if (this.longTermGoalStore.selectEntity(currentGoal.__id)) {
      await this.longTermGoalStore.update(currentGoal.__id, { longTermGoalNotes: updatedNotes });
    } else if (this.quarterlyGoalStore.selectEntity(currentGoal.__id)) {
      await this.quarterlyGoalStore.update(currentGoal.__id, { notes: updatedNotes });
    }
  };

  // --------------- OTHER -------------------------------

  constructor(
    private injector: Injector,
    @Inject(BATCH_WRITE_SERVICE) private batch: BatchWriteService,
  ) { }

  // --------------- LOAD AND CLEANUP --------------------

  ngOnInit(): void {
  }
}
