import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plus, Eye, Edit } from 'lucide-react';

interface Job {
  id: number;
  title: string;
  department: string;
  status: 'Ativa' | 'Inativa';
  applications: number;
  createdDate: string;
  description: string;
  requirements: string;
}

interface Candidate {
  id: number;
  name: string;
  email: string;
  jobTitle: string;
  status: 'Triagem' | 'Entrevista' | 'Aprovado' | 'Reprovado';
  appliedDate: string;
}

const mockJobs: Job[] = [
  {
    id: 1,
    title: 'Desenvolvedor React Senior',
    department: 'TI',
    status: 'Ativa',
    applications: 12,
    createdDate: '2024-10-01',
    description: 'Desenvolvedor experiente em React para projetos inovadores.',
    requirements: 'React, TypeScript, 5+ anos de experiência'
  },
  {
    id: 2,
    title: 'Analista de Marketing Digital',
    department: 'Marketing',
    status: 'Ativa',
    applications: 8,
    createdDate: '2024-09-25',
    description: 'Profissional para estratégias de marketing digital.',
    requirements: 'Google Ads, SEO, Analytics, 3+ anos'
  },
  {
    id: 3,
    title: 'Designer UX/UI',
    department: 'Criativo',
    status: 'Inativa',
    applications: 15,
    createdDate: '2024-09-15',
    description: 'Designer para experiência do usuário e interfaces.',
    requirements: 'Figma, Sketch, Portfolio, 2+ anos'
  }
];

const mockCandidates: Candidate[] = [
  { id: 1, name: 'Carlos Silva', email: 'carlos@email.com', jobTitle: 'Desenvolvedor React Senior', status: 'Entrevista', appliedDate: '2024-10-15' },
  { id: 2, name: 'Ana Paula', email: 'ana@email.com', jobTitle: 'Analista de Marketing Digital', status: 'Aprovado', appliedDate: '2024-10-10' },
  { id: 3, name: 'Roberto Santos', email: 'roberto@email.com', jobTitle: 'Desenvolvedor React Senior', status: 'Triagem', appliedDate: '2024-10-20' },
  { id: 4, name: 'Fernanda Lima', email: 'fernanda@email.com', jobTitle: 'Designer UX/UI', status: 'Reprovado', appliedDate: '2024-09-28' },
];

export function RecruitmentPage() {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [candidates] = useState<Candidate[]>(mockCandidates);
  const [showJobForm, setShowJobForm] = useState(false);
  const [viewingJob, setViewingJob] = useState<Job | null>(null);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    department: '',
    description: '',
    requirements: ''
  });

  const handleJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob: Job = {
      id: Date.now(),
      ...jobFormData,
      status: 'Ativa',
      applications: 0,
      createdDate: new Date().toISOString().split('T')[0]
    };
    setJobs([...jobs, newJob]);
    setJobFormData({ title: '', department: '', description: '', requirements: '' });
    setShowJobForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativa': return 'bg-green-100 text-green-800';
      case 'Inativa': return 'bg-gray-100 text-gray-800';
      case 'Triagem': return 'bg-blue-100 text-blue-800';
      case 'Entrevista': return 'bg-yellow-100 text-yellow-800';
      case 'Aprovado': return 'bg-green-100 text-green-800';
      case 'Reprovado': return 'bg-red-100 text-red-800';
      default: return '';
    }
  };

  const candidatesByStatus = {
    Triagem: candidates.filter(c => c.status === 'Triagem').length,
    Entrevista: candidates.filter(c => c.status === 'Entrevista').length,
    Aprovado: candidates.filter(c => c.status === 'Aprovado').length,
    Reprovado: candidates.filter(c => c.status === 'Reprovado').length,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Recrutamento</h1>
          <p className="text-gray-600">Gerencie vagas e candidatos</p>
        </div>
      </div>

      <Tabs defaultValue="jobs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="jobs">Vagas</TabsTrigger>
          <TabsTrigger value="funnel">Funil de Candidatos</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-6">
          {/* Job Actions */}
          <div className="flex justify-end">
            <Dialog open={showJobForm} onOpenChange={setShowJobForm}>
              <DialogTrigger asChild>
                <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Vaga
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Nova Vaga</DialogTitle>
                  <DialogDescription>
                    Preencha os dados para criar uma nova vaga de emprego
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleJobSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título da Vaga</Label>
                    <Input
                      id="title"
                      value={jobFormData.title}
                      onChange={(e) => setJobFormData({ ...jobFormData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Departamento</Label>
                    <Input
                      id="department"
                      value={jobFormData.department}
                      onChange={(e) => setJobFormData({ ...jobFormData, department: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      value={jobFormData.description}
                      onChange={(e) => setJobFormData({ ...jobFormData, description: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="requirements">Requisitos</Label>
                    <Textarea
                      id="requirements"
                      value={jobFormData.requirements}
                      onChange={(e) => setJobFormData({ ...jobFormData, requirements: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowJobForm(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                      Criar Vaga
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Jobs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Vagas Disponíveis ({jobs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Departamento</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Candidaturas</TableHead>
                    <TableHead>Data de Criação</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">{job.title}</TableCell>
                      <TableCell>{job.department}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(job.status)}>
                          {job.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{job.applications}</TableCell>
                      <TableCell>{new Date(job.createdDate).toLocaleDateString('pt-BR')}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setViewingJob(job)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg">
                              {viewingJob && (
                                <>
                                  <DialogHeader>
                                    <DialogTitle>{viewingJob.title}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label>Departamento</Label>
                                      <p className="text-sm text-gray-600">{viewingJob.department}</p>
                                    </div>
                                    <div>
                                      <Label>Descrição</Label>
                                      <p className="text-sm text-gray-600">{viewingJob.description}</p>
                                    </div>
                                    <div>
                                      <Label>Requisitos</Label>
                                      <p className="text-sm text-gray-600">{viewingJob.requirements}</p>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                      <Badge className={getStatusColor(viewingJob.status)}>
                                        {viewingJob.status}
                                      </Badge>
                                      <span className="text-sm text-gray-500">
                                        {viewingJob.applications} candidatura(s)
                                      </span>
                                    </div>
                                  </div>
                                </>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-6">
          {/* Funnel Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Object.entries(candidatesByStatus).map(([status, count]) => (
              <Card key={status}>
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-[#0D1B2A]">{count}</p>
                    <p className="text-sm text-gray-600">{status}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Candidates Table */}
          <Card>
            <CardHeader>
              <CardTitle>Candidatos ({candidates.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Vaga</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data de Aplicação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {candidates.map((candidate) => (
                    <TableRow key={candidate.id}>
                      <TableCell className="font-medium">{candidate.name}</TableCell>
                      <TableCell>{candidate.email}</TableCell>
                      <TableCell>{candidate.jobTitle}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(candidate.status)}>
                          {candidate.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(candidate.appliedDate).toLocaleDateString('pt-BR')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}