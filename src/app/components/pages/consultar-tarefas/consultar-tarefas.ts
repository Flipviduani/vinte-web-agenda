import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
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

interface PaginaTarefas {
  content: Tarefa[];
  first: boolean;
  last: boolean;
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

@Component({
  imports: [CommonModule, Navbar, ReactiveFormsModule],
  selector: 'app-consultar-tarefas',
  styleUrl: './consultar-tarefas.css',
  templateUrl: './consultar-tarefas.html',
})
export class ConsultarTarefas {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly tamanhoPagina = 10;

  formConsulta = new FormGroup({
    dataInicio: new FormControl('', Validators.required),
    dataFim: new FormControl('', Validators.required),
  });

  tarefas = signal<Tarefa[]>([]);
  pagina = signal<PaginaTarefas | null>(null);
  carregando = signal(false);
  pesquisou = signal(false);
  mensagemErro = signal('');
  mensagemSucesso = signal('');
  excluindoId = signal<string | null>(null);
  atualizandoStatusId = signal<string | null>(null);

  pesquisarTarefas(): void {
    this.mensagemSucesso.set('');
    this.consultarTarefas();
  }

  consultarTarefas(numeroPagina = 0): void {
    this.mensagemErro.set('');

    if (this.formConsulta.invalid) {
      this.formConsulta.markAllAsTouched();
      return;
    }

    const { dataInicio, dataFim } = this.formConsulta.getRawValue();
    if (!dataInicio || !dataFim) {
      return;
    }

    if (dataInicio > dataFim) {
      this.mensagemErro.set('A data de início deve ser anterior ou igual à data de fim.');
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
    const params = new HttpParams()
      .set('dataInicio', dataInicio)
      .set('dataFim', dataFim)
      .set('pagina', numeroPagina)
      .set('tamanho', this.tamanhoPagina);

    this.carregando.set(true);
    this.pesquisou.set(true);

    this.http.get<PaginaTarefas>('http://localhost:8083/api/v1/tarefas', { headers, params })
      .subscribe({
        next: (resposta) => {
          this.tarefas.set(resposta.content);
          this.pagina.set(resposta);
          this.carregando.set(false);
        },
        error: () => {
          this.mensagemErro.set('Falha ao consultar tarefas. Tente novamente.');
          this.carregando.set(false);
        },
      });
  }

  excluirTarefa(tarefa: Tarefa): void {
    if (!window.confirm(`Deseja realmente excluir a tarefa "${tarefa.nome}"?`)) {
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
    const paginaAtual = this.pagina();
    const numeroPagina = paginaAtual?.number ?? 0;
    const paginaParaRecarregar =
      numeroPagina > 0 && this.tarefas().length === 1 ? numeroPagina - 1 : numeroPagina;

    this.mensagemErro.set('');
    this.mensagemSucesso.set('');
    this.excluindoId.set(tarefa.id);

    this.http.delete<void>(`http://localhost:8083/api/v1/tarefas/${tarefa.id}`, { headers })
      .subscribe({
        next: () => {
          this.mensagemSucesso.set('Tarefa excluída com sucesso.');
          this.excluindoId.set(null);
          this.consultarTarefas(paginaParaRecarregar);
        },
        error: () => {
          this.mensagemErro.set('Falha ao excluir tarefa. Tente novamente.');
          this.excluindoId.set(null);
        },
      });
  }

  alterarStatusTarefa(tarefa: Tarefa): void {
    const usuarioJson = sessionStorage.getItem('usuario');
    if (!usuarioJson) {
      this.mensagemErro.set('Não foi possível identificar o usuário autenticado.');
      return;
    }

    const usuario = JSON.parse(usuarioJson);
    const headers = new HttpHeaders({
      Authorization: 'Bearer ' + usuario.accessToken,
      Accept: '*/*',
      'Content-Type': 'application/json',
    });
    const finalizado = !tarefa.finalizado;
    const paginaAtual = this.pagina()?.number ?? 0;

    this.mensagemErro.set('');
    this.mensagemSucesso.set('');
    this.atualizandoStatusId.set(tarefa.id);

    this.http.patch<void>(
      `http://localhost:8083/api/v1/tarefas/${tarefa.id}`,
      finalizado,
      { headers },
    ).subscribe({
      next: () => {
        this.mensagemSucesso.set(
          finalizado ? 'Tarefa finalizada com sucesso.' : 'Tarefa marcada como pendente com sucesso.',
        );
        this.atualizandoStatusId.set(null);
        this.consultarTarefas(paginaAtual);
      },
      error: () => {
        this.mensagemErro.set('Falha ao alterar o status da tarefa. Tente novamente.');
        this.atualizandoStatusId.set(null);
      },
    });
  }

  editarTarefa(tarefa: Tarefa): void {
    this.router.navigate(['/editar-tarefa'], { state: { tarefa } });
  }
}
