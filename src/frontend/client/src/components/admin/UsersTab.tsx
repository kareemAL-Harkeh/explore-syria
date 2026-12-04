import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/LanguageContext";
import { Loader2, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminTabProps } from "./AdminTabTypes";

export function UsersTab({ adminData }: AdminTabProps) {
  const { tr } = useLanguage();
  return (
    <TabsContent value="users">
            {adminData.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : (
              <div className="grid gap-4">
                {adminData.users.map((user) => (
                  <Card key={user.id} className="border-muted/70">
                    <CardContent className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="font-semibold">
                          {user.fullName || user.username}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 md:min-w-[200px]">
                        <Select
                          value={user.userRole}
                          onValueChange={(role) =>
                            adminData.updateUserRole.mutate({
                              userId: user.id,
                              role,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={tr("الدور", "Role")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="User">{tr("مستخدم", "User")}</SelectItem>
                            <SelectItem value="Admin">{tr("مسؤول", "Admin")}</SelectItem>
                            <SelectItem value="Influencer">
                              {tr("صانع محتوى", "Influencer")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            confirm(tr("حذف هذا المستخدم؟", "Delete user?")) &&
                            adminData.deleteUser.mutate(user.id)
                          }
                        >
                          {tr("حذف المستخدم", "Delete User")}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
  );
}
