import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user';
import { environment } from '../../../../environments/environment';
import { User } from '../models/user';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;
  const api = `${environment.apiUrl}/users`;

  const mockUser: User = {
    id: '1',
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
      providers: [UserService],
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getAll deve retornar lista de usuários', () => {
    service.getAll().subscribe((res) => {
      expect(res.length).toBe(1);
      expect(res[0]).toEqual(mockUser);
    });

    const req = httpMock.expectOne(api);
    expect(req.request.method).toBe('GET');
    req.flush([mockUser]);
  });

  it('getById deve retornar um usuário', () => {
    service.getById('1').subscribe((res) => {
      expect(res).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${api}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);
  });

  it('create deve adicionar um usuário', () => {
    service.create(mockUser).subscribe((res) => {
      expect(res).toEqual(mockUser);
    });

    const req = httpMock.expectOne(api);
    expect(req.request.method).toBe('POST');
    req.flush(mockUser);
  });

  it('update deve atualizar um usuário', () => {
    const updated = { ...mockUser, nome: 'João Atualizado' };
    service.update('1', updated).subscribe((res) => {
      expect(res.nome).toBe('João Atualizado');
    });

    const req = httpMock.expectOne(`${api}/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(updated);
  });

  it('delete deve remover um usuário', () => {
    service.delete('1').subscribe((res) => {
      expect(res).toBeUndefined();
    });

    const req = httpMock.expectOne(`${api}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('addAddress deve adicionar endereço', () => {
    const address = { cep: '01000-000', logradouro: 'Rua Teste' };
    service.addAddress('1', address).subscribe((res) => {
      expect(res).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${api}/1/address`);
    expect(req.request.method).toBe('POST');
    req.flush(mockUser);
  });
});

