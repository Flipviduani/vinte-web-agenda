import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Navbar } from '../../shared/navbar/navbar';

interface Tarefa {
  id: string;
  nome: string;
  data: string;
  hora: string;
  prioridade: string;
  categoria: string;
  usuario: string;
  finalizado: boolean;
}

@Component({
  imports: [CommonModule, Navbar, ReactiveFormsModule],
  selector: 'app-editar-tarefa',
  styleUrl: './editar-tarefa.css',
  templateUrl: './editar-tarefa.html',
})
export class EditarTarefa {
  private http = inject(HttpClient);
  private router = inject(Router);

  tarefaId = signal('');
  mensagemSucesso = signal('');
  mensagemErro = signal('');
  atualizando = signal(false);

  formEdicao = new FormGroup({
    nome: new FormControl('', Validators.required),
    data: new FormControl('', Validators.required),
    hora: new FormControl('', Validators.required),
    categoria: new FormControl('', Validators.required),
    prioridade: new FormControl('', Validators.required),
    usuario: new FormControl(''),
  });

  ngOnInit(): void {
    const tarefa = history.state?.tarefa as Tarefa | undefined;
    if (!tarefa?.id) {
      this.mensagemErro.set('Tarefa não selecionada. Volte à consulta e escolha uma tarefa para editar.');
      return;
    }

    this.tarefaId.set(tarefa.id);
    this.formEdicao.patchValue({
      nome: tarefa.nome,
      data: tarefa.data,
      hora: tarefa.hora.slice(0, 5),
      categoria: tarefa.categoria,
      prioridade: tarefa.prioridade,
      usuario: tarefa.usuario,
    });
  }

  atualizarTarefa(): void {
    if (this.formEdicao.invalid || !this.tarefaId()) {
      this.formEdicao.markAllAsTouched();
      return;
    }

    const usuarioJson = sessionStorage.getItem('usuario');
    if (!usuarioJson) {
      this.mensagemErro.set('Não foi possível identificar o usuário autenticado.');
      return;
    }

    const usuario = JSON.parse(usuarioJson);
    const headers = new HttpHeaders({
      Authorization: 'Bearer ' + usuario.accessToken,
    });

    this.mensagemErro.set('');
    this.mensagemSucesso.set('');
    this.atualizando.set(true);

    this.http.put(
      `http://localhost:8083/api/v1/tarefas/${this.tarefaId()}`,
      this.formEdicao.value,
      { headers },
    ).subscribe({
      next: () => {
        this.mensagemSucesso.set('Tarefa atualizada com sucesso.');
        this.atualizando.set(false);
      },
      error: () => {
        this.mensagemErro.set('Falha ao atualizar tarefa. Tente novamente.');
        this.atualizando.set(false);
      },
    });
  }

  voltarParaConsulta(): void {
    this.router.navigate(['/consultar-tarefas']);
  }
}
