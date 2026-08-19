import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SeanceService } from '../../core/services/seance.service';
import { SalleService } from '../../core/services/salle.service';
import { AuthService } from '../../core/services/auth.service';
import { Seance } from '../../core/models/seance.model';
import { Salle } from '../../core/models/salle.model';
import { BookingDialogComponent } from '../../shared/components/booking-dialog/booking-dialog.component';

@Component({
  selector: 'app-seances',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatDialogModule],
  templateUrl: './seances.component.html',
  styleUrls: ['./seances.component.scss']
})
export class SeancesComponent implements OnInit {
  authService = inject(AuthService);
  private seanceService = inject(SeanceService);
  private salleService = inject(SalleService);
  private dialog = inject(MatDialog);

  seances = signal<Seance[]>([]);
  salles = signal<Salle[]>([]);

  selectedSalleId = signal<number | null>(null);

  filteredSeances = computed(() => {
    const sid = this.selectedSalleId();
    if (!sid) return this.seances();
    return this.seances().filter(s => s.salle?.id === sid);
  });

  ngOnInit(): void {
    this.loadSeances();
    this.salleService.getAll().subscribe(data => {
      this.salles.set(data);
    });
  }

  loadSeances(): void {
    this.seanceService.getAll().subscribe(data => this.seances.set(data));
  }

  openBooking(sc: Seance): void {
    this.dialog.open(BookingDialogComponent, {
      width: '620px',
      maxWidth: '95vw',
      data: { filmId: sc.film?.id, seanceId: sc.id }
    });
  }
}
