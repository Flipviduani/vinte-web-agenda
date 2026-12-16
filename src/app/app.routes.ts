import { Routes } from '@angular/router';
import { AutenticarUsuario } from './components/pages/autenticar-usuario/autenticar-usuario';
import { CriarUsuario } from './components/pages/criar-usuario/criar-usuario';
import { Dashboard } from './components/pages/dashboard/dashboard';
import { authGuard } from './guards/auth.guard';
import { CadastrarTarefa } from './components/pages/cadastrar-tarefa/cadastrar-tarefa';
import { ConsultarTarefas } from './components/pages/consultar-tarefas/consultar-tarefas';
import { EditarTarefa } from './components/pages/editar-tarefa/editar-tarefa';

export const routes: Routes = [
    {
        path: 'autenticar-usuario', //rota de navegação
        component: AutenticarUsuario //componente
    },
    {
        path: 'criar-usuario', //rota de navegação
        component: CriarUsuario //componente
    },
    {
        path: 'dashboard', //rota de navegação
        component: Dashboard, //componente
        canActivate: [authGuard]
    },
    {
        path: 'cadastrar-tarefa', //rota de navegação
        component: CadastrarTarefa, //componente
        canActivate: [authGuard]
    },
    {
        path: 'consultar-tarefas', //rota de navegação
        component: ConsultarTarefas, //componente
        canActivate: [authGuard]
    },
    {
        path: 'editar-tarefa', //rota de navegação
        component: EditarTarefa, //componente
        canActivate: [authGuard]
    },
    {
        //Mapeamento da página / rota inicial do projeto
        path: '', pathMatch: 'full',
        redirectTo: '/autenticar-usuario'
    }
];
