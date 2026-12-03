import { Component, OnInit, ChangeDetectionStrategy, input, output, inject, WritableSignal, Signal, signal, computed, Inject, Injector } from '@angular/core';
import { NotesHeaderAnimations } from './notes-header.animations';
import { User } from 'src/app/core/store/user/user.model';
import { AuthStore } from 'src/app/core/store/auth/auth.store';
import { BatchWriteService, BATCH_WRITE_SERVICE } from 'src/app/core/store/batch-write.service';
import { LongTermGoal } from 'src/app/core/store/long-term-goal/long-term-goal.model';
import { QuarterlyGoal } from 'src/app/core/store/quarterly-goal/quarterly-goal.model';

@Component({
  selector: 'app-notes-header',
  templateUrl: './notes-header.component.html',
  styleUrls: ['./notes-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: NotesHeaderAnimations,
  standalone: true,
  imports: [
  ],
})
export class NotesHeaderComponent implements OnInit {
  readonly authStore = inject(AuthStore);
  // --------------- INPUTS AND OUTPUTS ------------------

  /* Input boilerplate receiving either LongTermGoal or QuarterlyGoal datatype to pass as variable 'goal' to HTML.*/

  goal: Signal<LongTermGoal | QuarterlyGoal> = input.required<LongTermGoal | QuarterlyGoal>();
  close = output<void>();


  /** The current signed in user. */
  currentUser: Signal<User> = this.authStore.user;

  // --------------- LOCAL UI STATE ----------------------

  /** Loading icon. */
  loading: WritableSignal<boolean> = signal(false);

  // --------------- COMPUTED DATA -----------------------

  isLongTermGoal(goal: LongTermGoal | QuarterlyGoal): goal is LongTermGoal {
    return 'oneYear' in goal;
  } //By using a property unique to LongTermGoal, we can build a sort of type guard and prevent type errors when a quarterlyGoal comes through.

  /* Check if the goal passed in is longTerm or quarterlyGoal. This Signal is useful when doing the if else logic in the related HTML file.*/
  isLongTerm: Signal<boolean> = computed(() => this.isLongTermGoal(this.goal()));

  // TODO (1/5): remove unused oneYearTitle and fiveYearTitle computed signals once 1-year and 5-year labels are in notes-sheet
  // /* The following two Signals are helpers to return the oneYear and fiveYear titles of the LongTermGoal, provided the current goal is a longTermGoal. It checks to see if it is, else, it will just return empty space.*/
  // oneYearTitle: Signal<string> = computed(() => {
  //   const currentGoal = this.goal();
  //   return this.isLongTermGoal(currentGoal) ? currentGoal.oneYear : "";

  // });

  // fiveYearTitle: Signal<string> = computed(() => {
  //   const currentGoal = this.goal();
  //   return this.isLongTermGoal(currentGoal) ? currentGoal.fiveYear : "";

  // });

  /* If the goal passed in is a quarterlyGoal, it will return the title / header of the quarterlyGoal.*/

  quarterlyTitle: Signal<string> = computed(() => {
    const currentGoal = this.goal();
    return this.isLongTermGoal(currentGoal) ? "" : currentGoal.text;
  });








  // --------------- EVENT HANDLING ----------------------

  onClose(): void {
    this.close.emit();
  }

  // --------------- OTHER -------------------------------

  constructor(
    private injector: Injector,
    @Inject(BATCH_WRITE_SERVICE) private batch: BatchWriteService,
  ) { }

  // --------------- LOAD AND CLEANUP --------------------

  ngOnInit(): void {
  }
}
