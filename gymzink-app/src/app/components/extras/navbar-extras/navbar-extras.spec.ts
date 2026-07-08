import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarExtras } from './navbar-extras';

describe('NavbarExtras', () => {
  let component: NavbarExtras;
  let fixture: ComponentFixture<NavbarExtras>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarExtras],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarExtras);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
