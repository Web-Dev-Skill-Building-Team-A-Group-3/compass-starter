import { Component, OnInit, ChangeDetectionStrategy, input, output, inject, WritableSignal, Signal, signal, computed, Inject, Injector } from '@angular/core';
import { NotesAndResourcesAnimations } from './notes-and-resources.animations';
import { User } from 'src/app/core/store/user/user.model';
import { AuthStore } from 'src/app/core/store/auth/auth.store';
import { BatchWriteService, BATCH_WRITE_SERVICE } from 'src/app/core/store/batch-write.service';
import { NotesSheetComponent } from './notes-sheet/notes-sheet.component';
import { NotesHeaderComponent } from './notes-header/notes-header.component';
import { LongTermGoal } from 'src/app/core/store/long-term-goal/long-term-goal.model';
import { LongTermGoalStore } from 'src/app/core/store/long-term-goal/long-term-goal.store';
import { QuarterlyGoalStore } from 'src/app/core/store/quarterly-goal/quarterly-goal.store';
import { QuarterlyGoal } from 'src/app/core/store/quarterly-goal/quarterly-goal.model';


@Component({
  selector: 'app-notes-and-resources',
  templateUrl: './notes-and-resources.component.html',
  styleUrls: ['./notes-and-resources.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: NotesAndResourcesAnimations,
  standalone: true,
  imports: [NotesHeaderComponent, NotesSheetComponent
  ],
})


export class NotesAndResourcesComponent implements OnInit {
  readonly authStore = inject(AuthStore);
  readonly longTermStore = inject(LongTermGoalStore); //import the shared LongTermGoalStore instance into this .ts file in order to access shared attributes available across the entire app 
  readonly quarterlyStore = inject(QuarterlyGoalStore); //import the shared QuarterlyGoalStore instance into this .ts file in order to access shared attributes available across the entire app

  // --------------- INPUTS AND OUTPUTS ------------------

  /** 
   * Route parameter value representing what goal we're taking notes on.
   * IMPORTANT: This can be either an id for a long term goal or quarterly goal,
   * which will significantly impact the UI and your queries!
   */
  goalId: Signal<string> = input.required<string>();

  /** The current signed in user. */
  currentUser: Signal<User> = this.authStore.user;

  // --------------- LOCAL UI STATE ----------------------

  /** Loading icon. */
  loading: WritableSignal<boolean> = signal(false);

  // --------------- COMPUTED DATA -----------------------

  /*
  using goalId, we use the following two methods to find out which type of goal 
  the goalID belongs to, in order to properly display relevant information on the notes sheet
  If the goalID returns an undefined for longTermGoal, but a QuarterlyTermGoal for quarterlyTermGoal, 
  then we know the goalID refers to a quarterly goal, and vice versa
  */
  longTermGoal: Signal<LongTermGoal | undefined> = computed(
    () => this.longTermStore.selectEntity(this.goalId())
  );

  quarterlyTermGoal: Signal<QuarterlyGoal | undefined> = computed(
    () => this.quarterlyStore.selectEntity(this.goalId())
  );


  // --------------- EVENT HANDLING ----------------------

  // TODO (1/5): inject Router and add a handler to navigate back to /home when NotesHeaderComponent emits close

  // --------------- OTHER -------------------------------

  constructor(
    private injector: Injector,
    @Inject(BATCH_WRITE_SERVICE) private batch: BatchWriteService,
  ) { }

  // --------------- LOAD AND CLEANUP --------------------

  ngOnInit(): void {
    const id = this.goalId();
    this.longTermStore.load([['__id', '==', id]], {});
    this.quarterlyStore.load([['__id', '==', id]], {});
  }
}
