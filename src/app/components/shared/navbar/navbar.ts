import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  imports: [
    CommonModule
  ],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {

  nomeUsuario = signal ('');
  emailUsuario = signal ('');
  perfilUsuario = signal ('');

  ngOnInit(){
    const dados = sessionStorage.getItem('usuario') as string;
    const usuario = JSON.parse(dados);

    this.nomeUsuario.set(usuario.nome);
    this.emailUsuario.set(usuario.email);
    this.perfilUsuario.set(usuario.perfil);
  }

  logout(){
    if(confirm('Deseja realmente sair do sistema?')){
      sessionStorage.removeItem('usuario');
      location.href = '/';
    }
  }

}
