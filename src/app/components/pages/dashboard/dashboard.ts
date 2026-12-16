import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Navbar } from '../../shared/navbar/navbar';

interface Tarefa {
  id: string;
  prioridade: string;
  categoria: string;
  finalizado: boolean;
}

interface PaginaTarefas {
  content: Tarefa[];
  number: number;
  last: boolean;
  totalPages: number;
}

interface Contagem {
  nome: string;
  total: number;
}

interface ResumoTarefas {
  total: number;
  prioridades: Contagem[];
  finalizadas: number;
  pendentes: number;
  categorias: Contagem[];
}

@Component({
  imports: [CommonModule, Navbar, ReactiveFormsModule],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private http = inject(HttpClient);
  private readonly tamanhoPagina = 10;
  private readonly prioridadesPadrao = ['ALTA', 'MEDIA', 'BAIXA'];
  private readonly categoriasPadrao = [
    'TRABALHO',
    'ESTUDO',
    'LAZER',
    'FAMILIA',
    'SAUDE',
    'VIAGENS',
    'OUTROS',
  ];
  private readonly periodoAtual = this.obterPeriodoMesAtual();

  formConsulta = new FormGroup({
    dataInicio: new FormControl(this.periodoAtual.dataInicio, Validators.required),
    dataFim: new FormControl(this.periodoAtual.dataFim, Validators.required),
  });

  resumo = signal<ResumoTarefas | null>(null);
  carregando = signal(false);
  mensagemErro = signal('');

  ngOnInit(): void {
    this.consultarTarefas();
  }

  consultarTarefas(): void {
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

    this.resumo.set(null);
    this.carregando.set(true);
    this.buscarPagina(dataInicio, dataFim, 0, [], headers);
  }

  private buscarPagina(
    dataInicio: string,
    dataFim: string,
    numeroPagina: number,
    tarefasAcumuladas: Tarefa[],
    headers: HttpHeaders,
  ): void {
    const params = new HttpParams()
      .set('dataInicio', dataInicio)
      .set('dataFim', dataFim)
      .set('pagina', numeroPagina)
      .set('tamanho', this.tamanhoPagina);

    this.http.get<PaginaTarefas>('http://localhost:8083/api/v1/tarefas', { headers, params })
      .subscribe({
        next: (pagina) => {
          const tarefas = [...tarefasAcumuladas, ...pagina.content];
          if (pagina.last || pagina.number + 1 >= pagina.totalPages) {
            this.resumo.set(this.contarTarefas(tarefas));
            this.carregando.set(false);
            return;
          }

          this.buscarPagina(dataInicio, dataFim, pagina.number + 1, tarefas, headers);
        },
        error: () => {
          this.mensagemErro.set('Falha ao consultar tarefas. Tente novamente.');
          this.carregando.set(false);
        },
      });
  }

  private contarTarefas(tarefas: Tarefa[]): ResumoTarefas {
    const prioridades = new Map<string, number>(
      this.prioridadesPadrao.map((prioridade) => [prioridade, 0]),
    );
    const categorias = new Map<string, number>(
      this.categoriasPadrao.map((categoria) => [categoria, 0]),
    );
    let finalizadas = 0;

    for (const tarefa of tarefas) {
      prioridades.set(tarefa.prioridade, (prioridades.get(tarefa.prioridade) ?? 0) + 1);
      categorias.set(tarefa.categoria, (categorias.get(tarefa.categoria) ?? 0) + 1);
      if (tarefa.finalizado) {
        finalizadas += 1;
      }
    }

    return {
      total: tarefas.length,
      prioridades: Array.from(prioridades, ([nome, total]) => ({ nome, total })),
      finalizadas,
      pendentes: tarefas.length - finalizadas,
      categorias: Array.from(categorias, ([nome, total]) => ({ nome, total })),
    };
  }

  private obterPeriodoMesAtual(): { dataInicio: string; dataFim: string } {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = agora.getMonth() + 1;
    const mesFormatado = String(mes).padStart(2, '0');
    const dataInicio = `${ano}-${mesFormatado}-01`;
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const dataFim = `${ano}-${mesFormatado}-${String(ultimoDia).padStart(2, '0')}`;

    return { dataInicio, dataFim };
  }
}
