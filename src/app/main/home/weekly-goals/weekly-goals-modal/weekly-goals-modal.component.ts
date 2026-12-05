import { Component, OnInit, ChangeDetectionStrategy, input, output, inject, WritableSignal, Signal, signal, computed, Inject, Injector } from '@angular/core';
import { WeeklyGoalsModalAnimations } from './weekly-goals-modal.animations';
import { User } from 'src/app/core/store/user/user.model';
import { AuthStore } from 'src/app/core/store/auth/auth.store';
import { BatchWriteService, BATCH_WRITE_SERVICE } from 'src/app/core/store/batch-write.service';
import { WeeklyGoal } from 'src/app/core/store/weekly-goal/weekly-goal.model';
import { QuarterlyGoalsData, WeeklyGoalInForm } from '../../home.model';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField } from '@angular/material/form-field';
import { MatOption } from '@angular/material/core';
import { MatInput } from '@angular/material/input';
import { MatSelect, MatSelectTrigger } from '@angular/material/select';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { endOfWeek, startOfWeek } from 'src/app/core/utils/time.utils';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormArray, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-weekly-goals-modal',
  templateUrl: './weekly-goals-modal.component.html',
  styleUrls: ['./weekly-goals-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: WeeklyGoalsModalAnimations,
  standalone: true,
  imports: [
  ],
})
export class WeeklyGoalsModalComponent implements OnInit {
  readonly authStore = inject(AuthStore);

  allGoals: FormArray;
  // --------------- INPUTS AND OUTPUTS ------------------

  /** The current signed in user. */
  currentUser: Signal<User> = this.authStore.user;

  // --------------- LOCAL UI STATE ----------------------

  /** Loading icon. */
  loading: WritableSignal<boolean> = signal(false);

  // --------------- COMPUTED DATA -----------------------

  // --------------- EVENT HANDLING ----------------------
  async addGoalToForm(goal: Partial<WeeklyGoalInForm> | null) {
    this.allGoals.push(
      this.fb.group({
        text: [goal?.text ?? ''],
        __quarterlyGoalId: [goal?.__quarterlyGoalId ?? null],
        originalText: [goal?.originalText ?? ''],
        originalOrder: [goal?.originalOrder ?? ''],
        originalQuarterlyGoalId: [goal?.originalQuarterlyGoalId ?? ''],
        __weeklyGoalId: [goal?.__weeklyGoalId ?? null],
        __id: [goal?.__weeklyGoalId ?? null],
        _deleted: [goal?._deleted ?? false],
        _new: [goal?._new ?? true],
      }),
    );
  }
  deleteGoal(index: number): void {
    const goal = this.allGoals.at(index);
    if (goal.get('_new')?.value) {
      this.allGoals.removeAt(index);
    } else {
      goal.get('_deleted')?.setValue(true);
    }
  }
  get deletedCount(): number {
    return this.allGoals.controls.filter(
      goal => goal.get('_deleted')?.value === true
    ).length;
  }

  // get canSave(): boolean {
  // return this.allGoals.controls
  // .filter(goal => !goal.get('_deleted')?.value)
  // .every(goal => {
  //  const name = goal.get('text')?.value;
  //  return typeof name === 'string' && name.trim().length > 0;
  //  }); //gotta fix soon
  //}
  get canSave(): boolean {
    return this.allGoals.controls
      .filter(goal => !goal.get('_deleted')?.value)
      .every(goal => {
        const name = goal.get('text')?.value;
        const quarterlyGoalId = goal.get('__quarterlyGoalId')?.value;
        return (
          typeof name === 'string' && name.trim().length > 0 && quarterlyGoalId != null && quarterlyGoalId !== ''
        );
      });
  }


  async saveGoals(): Promise<void> {
    if (!this.canSave || this.loading()) {
      return;
    }
    this.loading.set(true);
    try {
      await this.data.updateWeeklyGoals(this.allGoals);
      this.dialogRef.close();
    } catch (error) {
      console.error('Failed to save weekly goals:', error);
    } finally {
      this.loading.set(false);
    }
  }
  // for this function I used a few examples from google and help from debumble: 
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
  // https://v18.angular.dev/guide/signals
  // https://v18.material.angular.dev/components/dialog/overview


  // --------------- OTHER -------------------------------

  constructor(
    private injector: Injector,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      goalDatas: Partial<QuarterlyGoalsData>[];
      incompleteGoals: WeeklyGoal[];
      emptyRow: boolean;
      updateWeeklyGoals: (weeklyGoalsFormArray: FormArray) => Promise<void>;
    },
    public dialogRef: MatDialogRef<WeeklyGoalsModalComponent>,
    private fb: FormBuilder,
  ) {
    console.log('Quarterly goals:', this.data.goalDatas);
    this.allGoals = this.fb.array([]);
    this.allGoals.clear();
    if (this.data.incompleteGoals.length == 0) {
      this.addGoalToForm(null);
    } else {
      this.data.incompleteGoals.forEach((goal) => {
        this.addGoalToForm({
          text: goal.text,
          __quarterlyGoalId: goal.__quarterlyGoalId,
          originalText: goal.text,
          originalOrder: goal.order,
          originalQuarterlyGoalId: goal.__quarterlyGoalId,
          __weeklyGoalId: goal.__id,
          _deleted: goal._deleted,
          _new: false,
        });
      });
      if (this.data.emptyRow) {
        this.addGoalToForm(null);
      }
    }
  }

  // --------------- LOAD AND CLEANUP --------------------

  ngOnInit(): void {
  }
}
