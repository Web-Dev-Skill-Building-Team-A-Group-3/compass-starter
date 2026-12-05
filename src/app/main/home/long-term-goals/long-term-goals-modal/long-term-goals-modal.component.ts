import { Component, ChangeDetectionStrategy, inject, WritableSignal, Signal, signal, computed } from '@angular/core';
import { LongTermGoalsModalAnimations } from './long-term-goals-modal.animations';
import { User } from 'src/app/core/store/user/user.model';
import { AuthStore } from 'src/app/core/store/auth/auth.store';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-long-term-goals-modal',
  templateUrl: './long-term-goals-modal.component.html',
  styleUrls: ['./long-term-goals-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: LongTermGoalsModalAnimations,
  standalone: true,
  imports: [
    FormsModule,
    MatIconModule,
    MatButtonModule,
  ],
})
export class LongTermGoalsModalComponent {
  readonly authStore = inject(AuthStore);
  private readonly dialogRef = inject(MatDialogRef<LongTermGoalsModalComponent>);
  private readonly data = inject( MAT_DIALOG_DATA );

  // --------------- INPUTS AND OUTPUTS ------------------

  /** The current signed in user. */
  currentUser: Signal<User> = this.authStore.user;

  /** Consts for the goals */
  oneYearGoal = signal(this.data.longTermGoal?.oneYear ?? '');
  fiveYearGoal = signal(this.data.longTermGoal?.fiveYear ?? '');
  // --------------- LOCAL UI STATE ----------------------

  /** Loading icon. */
  loading: WritableSignal<boolean> = signal(false);

  // --------------- COMPUTED DATA -----------------------
  /** Computed for validating the goals */
  isSaveDisabled = computed(() => {
    const oneYear = this.oneYearGoal().trim();
    const fiveYear = this.fiveYearGoal().trim();
    return oneYear === '' || fiveYear === '';
  });

  isEdited = computed(() => {
    return ((this.data.longTermGoal?.oneYear ?? '') !== this.oneYearGoal().trim() ||
    (this.data.longTermGoal?.fiveYear ?? '') !== this.fiveYearGoal().trim());
  });

  // --------------- EVENT HANDLING ----------------------
  async onSave(): Promise<void> {
    if (this.isSaveDisabled()) return;
    this.loading.set(true);
    await this.data.onSaveAfterClick({
      oneYear: this.oneYearGoal().trim(),
      fiveYear: this.fiveYearGoal().trim(),
    });
    this.loading.set(false);
  }

  onClose(): void {
    this.dialogRef.close();
  }
  // --------------- OTHER -------------------------------

  // --------------- LOAD AND CLEANUP --------------------
}
