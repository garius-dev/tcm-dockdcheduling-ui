import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SmartTableHeader } from "@/components/ui/smart-table-header";
import { UnlinkCompanyDialog } from "@/components/user/UnlinkCompanyDialog";
import { Badge } from "@/components/ui/badge";
import { Building2, Link as LinkIcon, Unlink } from "lucide-react";
import { toast } from "sonner";

// Mock data - mesma estrutura do admin
const MOCK_CLIENTS = [
  {
    id: "client-1",
    cnpj: "12.345.678/0001-90",
    razaoSocial: "Empresa A Logística Ltda",
    nomeFantasia: "Empresa A",
    cdNames: "CD São Paulo, CD Rio de Janeiro"
  },
  {
    id: "client-2",
    cnpj: "98.765.432/0001-10",
    razaoSocial: "Empresa B Transportes S.A.",
    nomeFantasia: "Empresa B",
    cdNames: "CD Belo Horizonte"
  },
  {
    id: "client-3",
    cnpj: "11.222.333/0001-44",
    razaoSocial: "Empresa C Distribuição Ltda",
    nomeFantasia: "Empresa C",
    cdNames: "CD Curitiba, CD Porto Alegre"
  },
  {
    id: "client-4",
    cnpj: "55.666.777/0001-88",
    razaoSocial: "Empresa D Cargas S.A.",
    nomeFantasia: "Empresa D",
    cdNames: "CD Brasília"
  }
];

interface Client {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  cdNames: string;
}

export default function MyCompanies() {
  // Estado inicial: usuário começa com a empresa A vinculada
  const [linkedCompanies, setLinkedCompanies] = useState<Client[]>([MOCK_CLIENTS[0]]);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalSearchTerm, setModalSearchTerm] = useState("");
  const [unlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [companyToUnlink, setCompanyToUnlink] = useState<Client | null>(null);

  // Empresas disponíveis para vincular (não vinculadas)
  const availableCompanies = useMemo(() => {
    const linkedIds = linkedCompanies.map(c => c.id);
    return MOCK_CLIENTS.filter(c => !linkedIds.includes(c.id));
  }, [linkedCompanies]);

  // Filtrar empresas disponíveis no modal
  const filteredAvailableCompanies = useMemo(() => {
    return availableCompanies.filter(company =>
      company.cnpj.toLowerCase().includes(modalSearchTerm.toLowerCase()) ||
      company.razaoSocial.toLowerCase().includes(modalSearchTerm.toLowerCase()) ||
      company.nomeFantasia.toLowerCase().includes(modalSearchTerm.toLowerCase())
    );
  }, [availableCompanies, modalSearchTerm]);

  // Filtrar empresas vinculadas na tabela principal
  const filteredLinkedCompanies = useMemo(() => {
    return linkedCompanies.filter(company =>
      company.cnpj.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.razaoSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [linkedCompanies, searchTerm]);

  // Vincular empresas selecionadas
  const handleLinkCompanies = () => {
    const newLinked = MOCK_CLIENTS.filter(c => selectedCompanies.includes(c.id));
    setLinkedCompanies([...linkedCompanies, ...newLinked]);
    setSelectedCompanies([]);
    setModalSearchTerm("");
    setLinkModalOpen(false);
    toast.success(`${newLinked.length} empresa(s) vinculada(s) com sucesso`);
  };

  // Iniciar desvinculação
  const handleStartUnlink = (company: Client) => {
    setCompanyToUnlink(company);
    setUnlinkDialogOpen(true);
  };

  // Confirmar desvinculação
  const handleConfirmUnlink = () => {
    if (companyToUnlink) {
      setLinkedCompanies(linkedCompanies.filter(c => c.id !== companyToUnlink.id));
      toast.success("Empresa desvinculada com sucesso");
    }
    setUnlinkDialogOpen(false);
    setCompanyToUnlink(null);
  };

  // Toggle seleção no modal
  const toggleCompanySelection = (companyId: string) => {
    setSelectedCompanies(prev =>
      prev.includes(companyId)
        ? prev.filter(id => id !== companyId)
        : [...prev, companyId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cadastrar Empresas</h1>
          <p className="text-muted-foreground">
            Gerencie as empresas vinculadas ao seu perfil
          </p>
        </div>
        <Button onClick={() => setLinkModalOpen(true)}>
          <LinkIcon className="mr-2 h-4 w-4" />
          Vincular Empresas
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Empresas Vinculadas</CardTitle>
          <CardDescription>
            {linkedCompanies.length === 0 
              ? "Nenhuma empresa vinculada. Clique em 'Vincular Empresas' para começar."
              : `${linkedCompanies.length} empresa(s) vinculada(s)`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {linkedCompanies.length > 0 && (
            <SmartTableHeader
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              placeholder="Buscar por CNPJ, razão social ou nome fantasia..."
              resultCount={filteredLinkedCompanies.length}
              totalCount={linkedCompanies.length}
            />
          )}

          {linkedCompanies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Você ainda não possui empresas vinculadas
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>CNPJ</TableHead>
                    <TableHead>Razão Social</TableHead>
                    <TableHead>Nome Fantasia</TableHead>
                    <TableHead>CDs Permitidos</TableHead>
                    <TableHead className="w-[100px]">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLinkedCompanies.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="font-mono">{company.cnpj}</TableCell>
                      <TableCell>{company.razaoSocial}</TableCell>
                      <TableCell>{company.nomeFantasia}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {company.cdNames.split(", ").map((cd, idx) => (
                            <Badge key={idx} variant="secondary">
                              {cd}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStartUnlink(company)}
                        >
                          <Unlink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Vinculação */}
      <Dialog open={linkModalOpen} onOpenChange={setLinkModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Vincular Empresas</DialogTitle>
            <DialogDescription>
              Selecione as empresas que deseja vincular ao seu perfil
            </DialogDescription>
          </DialogHeader>

          <SmartTableHeader
            searchTerm={modalSearchTerm}
            onSearchChange={setModalSearchTerm}
            placeholder="Buscar empresas..."
            resultCount={filteredAvailableCompanies.length}
            totalCount={availableCompanies.length}
            className="mb-0"
          />

          <ScrollArea className="h-[400px] rounded-md border">
            {filteredAvailableCompanies.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {availableCompanies.length === 0
                    ? "Todas as empresas já estão vinculadas"
                    : "Nenhuma empresa encontrada"}
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-2">
                {filteredAvailableCompanies.map((company) => (
                  <div
                    key={company.id}
                    className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => toggleCompanySelection(company.id)}
                  >
                    <Checkbox
                      checked={selectedCompanies.includes(company.id)}
                      onCheckedChange={() => toggleCompanySelection(company.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{company.nomeFantasia}</p>
                        <span className="font-mono text-sm text-muted-foreground">
                          {company.cnpj}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {company.razaoSocial}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {company.cdNames.split(", ").map((cd, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {cd}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setLinkModalOpen(false);
                setSelectedCompanies([]);
                setModalSearchTerm("");
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleLinkCompanies}
              disabled={selectedCompanies.length === 0}
            >
              Cadastrar ({selectedCompanies.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Confirmação de Desvinculação */}
      <UnlinkCompanyDialog
        open={unlinkDialogOpen}
        onOpenChange={setUnlinkDialogOpen}
        onConfirm={handleConfirmUnlink}
        companyName={companyToUnlink?.nomeFantasia || ""}
      />
    </div>
  );
}
