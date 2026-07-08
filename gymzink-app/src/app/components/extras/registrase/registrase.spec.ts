import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Registrase } from './registrase';

describe('Registrase', () => {
  let component: Registrase;
  let fixture: ComponentFixture<Registrase>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Registrase],
    }).compileComponents();

    fixture = TestBed.createComponent(Registrase);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
