import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Share } from './share';

describe('Share', () => {
  let service: Share;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Share);
  });

  it('should be created and build shareable URL with birthDate & location', () => {
    expect(service).toBeTruthy();
    expect(service.shareUrl()).toContain('birthDate=');
    expect(service.shareUrl()).toContain('location=');
  });
});
