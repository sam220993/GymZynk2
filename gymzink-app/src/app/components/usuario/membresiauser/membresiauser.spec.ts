import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Membresiauser } from './membresiauser';

describe('Membresiauser', () => {
  let component: Membresiauser;
  let fixture: ComponentFixture<Membresiauser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Membresiauser],
    }).compileComponents();

    fixture = TestBed.createComponent(Membresiauser);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
