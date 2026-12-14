import { Component, inject, signal } from '@angular/core';
import { Navbar } from '../../shared/navbar/navbar';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  imports: [
    Navbar,
    CommonModule,
    ReactiveFormsModule
  ],
  selector: 'app-cadastrar-tarefa',
  styleUrl: './cadastrar-tarefa.css',
  templateUrl: './cadastrar-tarefa.html',
})
export class CadastrarTarefa {

  private http = inject(HttpClient);

  mensagemSucesso = signal ('');
  mensagemErro = signal('');

  formCadastro = new FormGroup({
    nome : new FormControl('', [Validators.required]),
    data : new FormControl('', [Validators.required]),
    hora : new FormControl('', [Validators.required]),
    categoria : new FormControl('', [Validators.required]),
    prioridade : new FormControl('', [Validators.required]),
    usuario : new FormControl(''),
  });

  cadastrarTarefa(){
    const usuario = JSON.parse(sessionStorage.getItem('usuario')!);
    this.formCadastro.get('usuario')?.setValue(usuario.email);

    const headers = new HttpHeaders({
      'Authorization' : 'Bearer ' + usuario.accessToken
    });

    this.mensagemSucesso.set('');
    this.mensagemErro.set('');

    this.http.post('http://localhost:8083/api/v1/tarefas', this.formCadastro.value, {headers})
    .subscribe({
      next: () => {
        this.mensagemSucesso.set('Tarefa cadastrada com sucesso na agenda!');
        this.formCadastro.reset();
      },
      error: (e) => {
        this.mensagemErro.set('Falha ao cadastrar tarefa.');
      }
    });
  }

}
