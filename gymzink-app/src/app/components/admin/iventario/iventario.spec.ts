import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Iventario } from './iventario';

describe('Iventario', () => {
  let component: Iventario;
  let fixture: ComponentFixture<Iventario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Iventario],
    }).compileComponents();

    fixture = TestBed.createComponent(Iventario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
