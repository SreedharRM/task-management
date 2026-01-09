import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatProgressSpinnerModule],
  selector: 'app-task-modal',
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.css'],
})
export class TaskModalComponent implements OnChanges {
  @Input() initial: any | null = null;
  @Input() initialTitle = 'Edit Task';
  @Output() saved = new EventEmitter<any>();
  @Output() closed = new EventEmitter<void>();
  @Input() saving = false;

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      status: ['TODO'],
      category: ['OTHER'],
      priority: ['Medium'],
      assignee: [''],
      dueDate: [''],
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (this.initial) {
      this.form.patchValue({
        title: this.initial.title || '',
        description: this.initial.description || '',
        status: this.initial.status || 'TODO',
        category: this.initial.category || 'OTHER',
        priority: this.initial.priority || 'Medium',
        assignee: this.initial.assignee || '',
        dueDate: this.initial.dueDate ? (new Date(this.initial.dueDate)).toISOString().slice(0,10) : '',
      });
      this.initialTitle = this.initial.id ? 'Edit Task' : 'Create Task';
    }
  }

  save() {
    // dueDate validation: not allowed to be in the past
    const dd = this.form.get('dueDate')?.value;
    if (dd) {
      const d = new Date(dd);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      if (d < now) {
        this.form.get('dueDate')?.setErrors({ past: true });
        return;
      }
    }

    if (this.form.invalid) return;
    const val = { ...this.initial, ...this.form.value };
    this.saved.emit(val);
  }

  cancel() {
    this.closed.emit();
  }
}
