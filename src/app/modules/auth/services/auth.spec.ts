import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../../environments/environment';
import { User } from '../../users/models/user';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/auth`;

  // mocks
  const mockUser: User = {
    id: '123',
    nome: 'João Silva',
    email: 'joao@teste.com',
    cpf: '12345678900',
    telefone: '(11)99999-9999',
    password: 'Teste@123',
    addresses: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: PLATFORM_ID, useValue: 'browser' } 
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    // Mock do localStorage
    spyOn(localStorage, 'getItem').and.callFake((key: string) => mockStorage[key] || null);
    spyOn(localStorage, 'setItem').and.callFake((key: string, value: string) => {
      mockStorage[key] = value;
    });
    spyOn(localStorage, 'removeItem').and.callFake((key: string) => {
      delete mockStorage[key];
    });
  });

  afterEach(() => {
    httpMock.verify();
    mockStorage = {};
  });

  let mockStorage: Record<string, string> = {};

  it('deve fazer login e salvar o usuário no localStorage', () => {
    const credentials = { email: 'joao@teste.com', password: 'Teste@123' };

    service.login(credentials).subscribe((user) => {
      expect(user).toEqual(mockUser);
      expect(localStorage.setItem).toHaveBeenCalledWith('loggedUser', JSON.stringify(mockUser));
    });

    const req = httpMock.expectOne(`${apiUrl}/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'ok', user: mockUser });
  });


  it('deve retornar erro se o login falhar', () => {
    const credentials = { email: 'joao@teste.com', password: 'errada' };

    service.login(credentials).subscribe({
      next: () => fail('Deveria cair no erro'),
      error: (err) => {
        expect(err).toBeInstanceOf(Error);
        expect(err.message).toBe('Usuário ou senha inválidos.');
      },
    });

    const req = httpMock.expectOne(`${apiUrl}/login`);
    req.flush({ message: 'Credenciais inválidas' }, { status: 401, statusText: 'Unauthorized' });
  });


  it('deve retornar o usuário logado do localStorage', () => {
    mockStorage['loggedUser'] = JSON.stringify(mockUser);

    const user = service.getLoggedUser();
    expect(user?.email).toBe('joao@teste.com');
  });


  it('deve retornar null se não houver usuário logado', () => {
    delete mockStorage['loggedUser'];
    const user = service.getLoggedUser();
    expect(user).toBeNull();
  });


  it('deve retornar true se o usuário estiver logado', () => {
    mockStorage['loggedUser'] = JSON.stringify(mockUser);
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('deve retornar false se não estiver logado', () => {
    delete mockStorage['loggedUser'];
    expect(service.isLoggedIn()).toBeFalse();
  });


  it('deve remover o usuário do localStorage ao deslogar', () => {
    mockStorage['loggedUser'] = JSON.stringify(mockUser);
    service.logout();
    expect(localStorage.removeItem).toHaveBeenCalledWith('loggedUser');
  });
});

