import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CnpjInput } from "@/components/ui/cnpj-input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { cn } from "@/lib/utils";
const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha obrigatória")
});
const registerSchema = z.object({
  cnpj: z.string().min(18, "CNPJ inválido"),
  razaoSocial: z.string().min(1, "Razão social obrigatória"),
  nomeFantasia: z.string().min(1, "Nome fantasia obrigatório"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"]
});
type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;
export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: "onChange"
  });
  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: "onChange"
  });
  const onLoginSubmit = (data: LoginForm) => {
    console.log("Login:", data);
  };
  const onRegisterSubmit = (data: RegisterForm) => {
    console.log("Register:", data);
  };
  return <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-md border shadow-sm">
        <CardHeader className="space-y-4 text-center pb-4">
          <div className="flex justify-center">
            <Logo />
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 h-12">
              <TabsTrigger value="login" className="text-base font-medium">
                Login
              </TabsTrigger>
              <TabsTrigger value="register" className="text-base font-medium">
                Registre-se
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-6">
              <div className="space-y-2">
                <CardTitle className="text-2xl font-bold">Faça seu login</CardTitle>
                <CardDescription>
                  Entre com suas credenciais para acessar sua conta
                </CardDescription>
              </div>

              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    E-mail
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="email" type="email" placeholder="seu@email.com" className={cn("pl-10 h-12 bg-muted/30", loginForm.formState.errors.email && "border-red-500")} {...loginForm.register("email")} />
                  </div>
                  {loginForm.formState.errors.email && <p className="text-xs text-red-500">{loginForm.formState.errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="password" type={showPassword ? "text" : "password"} placeholder="senha" className={cn("pl-10 pr-10 h-12 bg-muted/30", loginForm.formState.errors.password && "border-red-500")} {...loginForm.register("password")} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && <p className="text-xs text-red-500">{loginForm.formState.errors.password.message}</p>}
                </div>

                <Button type="submit" className="w-full h-12 text-base font-medium">
                  Entrar
                </Button>
              </form>

              <div className="text-center">
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">Esqueceu a senha?</Link>
              </div>
            </TabsContent>

            <TabsContent value="register" className="space-y-6">
              <div className="space-y-2">
                <CardTitle className="text-2xl font-bold">Criar conta</CardTitle>
                <CardDescription>
                  Preencha os dados abaixo para criar sua conta
                </CardDescription>
              </div>

              <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cnpj" className="text-sm font-medium">
                    CNPJ
                  </Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
                    <CnpjInput id="cnpj" placeholder="00.000.000/0000-00" className={cn("pl-10 h-12 bg-muted/30", registerForm.formState.errors.cnpj && "border-red-500")} value={registerForm.watch("cnpj")} onChange={value => registerForm.setValue("cnpj", value, {
                    shouldValidate: true
                  })} />
                  </div>
                  {registerForm.formState.errors.cnpj && <p className="text-xs text-red-500">{registerForm.formState.errors.cnpj.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="razao-social" className="text-sm font-medium">
                    Razão Social
                  </Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="razao-social" type="text" placeholder="Razão Social da empresa" className="pl-10 h-12 bg-muted/30" readOnly {...registerForm.register("razaoSocial")} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nome-fantasia" className="text-sm font-medium">
                    Nome Fantasia
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="nome-fantasia" type="text" placeholder="Nome Fantasia da empresa" className="pl-10 h-12 bg-muted/30" readOnly {...registerForm.register("nomeFantasia")} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-email" className="text-sm font-medium">
                    E-mail
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="register-email" type="email" placeholder="seu@email.com" className={cn("pl-10 h-12 bg-muted/30", registerForm.formState.errors.email && "border-red-500")} {...registerForm.register("email")} />
                  </div>
                  {registerForm.formState.errors.email && <p className="text-xs text-red-500">{registerForm.formState.errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password" className="text-sm font-medium">
                    Senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="register-password" type={showPassword ? "text" : "password"} placeholder="Digite sua senha" className={cn("pl-10 pr-10 h-12 bg-muted/30", registerForm.formState.errors.password && "border-red-500")} {...registerForm.register("password")} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && <p className="text-xs text-red-500">{registerForm.formState.errors.password.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirmar senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} placeholder="Confirme sua senha" className={cn("pl-10 pr-10 h-12 bg-muted/30", registerForm.formState.errors.confirmPassword && "border-red-500")} {...registerForm.register("confirmPassword")} />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {registerForm.formState.errors.confirmPassword && <p className="text-xs text-red-500">{registerForm.formState.errors.confirmPassword.message}</p>}
                </div>

                <Button type="submit" className="w-full h-12 text-base font-medium">
                  Criar conta
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      
    </div>;
}