import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  selector: 'app-criar-usuario',
  styleUrl: './criar-usuario.css',
  templateUrl: './criar-usuario.html',
})
export class CriarUsuario {

    //injeção de dependência do HttpClient
    private http = inject(HttpClient);

    //Mensagens
    mensagemSucesso = signal('');
    mensagemErro = signal('');

    //Criando um formulário reativo
    formCriarUsuario = new FormGroup({
        nome : new FormControl('', [
          Validators.required,
          Validators.minLength(6),
        ]),
        email : new FormControl('', [
          Validators.required,
          Validators.email,
        ]),
        senha : new FormControl('', [
          Validators.required,
          Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[\p{P}\p{S}])\S{8,}$/u)
        ])
    });

    //Função para executar chamadas na API
    criarUsuario() {
      
        //Limpar as mensagens
        this.mensagemSucesso.set('');
        this.mensagemErro.set('');
      
        //Enviar uma requisição POST para a API
        this.http.post<any>('http://localhost:8082/api/v1/usuario/criar', this.formCriarUsuario.value)
          .subscribe({
            next: (resposta) => { //Capturando a resposta de sucesso da API
                //Exibir o atributo 'mensagem' retornado pela API
                this.mensagemSucesso.set(resposta.mensagem);
                //Limpar o formulário
                this.formCriarUsuario.reset();
            },
            error: (e) => { //Capturando a resposta de erro da API
                //Exibir o atributo 'mensagem' retornado pela API
                this.mensagemErro.set(e.error.mensagem);
            }
          });
    }
}
