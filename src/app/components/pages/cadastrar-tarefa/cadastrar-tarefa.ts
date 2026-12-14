import { Component } from '@angular/core';
import { Navbar } from '../../shared/navbar/navbar';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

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

  formCadastro = new FormGroup({
    nome : new FormControl('', [Validators.required]),
    data : new FormControl('', [Validators.required]),
    hora : new FormControl('', [Validators.required]),
    categoria : new FormControl('', [Validators.required]),
    prioridade : new FormControl('', [Validators.required]),
    usuario : new FormControl(''),
  });

  cadastrarTarefa(){
    console.log(this.formCadastro.value);
  }

}
