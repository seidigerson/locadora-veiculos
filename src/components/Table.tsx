import type { ReactNode } from "react";
import { Button } from "./Button";

export interface Coluna<T> {
  titulo: string;
  render: (item: T) => ReactNode;
}

interface TableProps<T extends { id?: string }> {
  columns: Coluna<T>[];
  data: T[];
  onEditar?: (item: T) => void;
  onExcluir?: (item: T) => void;
  mensagemVazia?: string;
}

export function Table<T extends { id?: string }>({
  columns,
  data,
  onEditar,
  onExcluir,
  mensagemVazia = "Nenhum registro encontrado.",
}: TableProps<T>) {
  const temAcoes = onEditar || onExcluir;

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle">
        <thead>
          <tr>
            {columns.map((coluna) => (
              <th key={coluna.titulo}>{coluna.titulo}</th>
            ))}
            {temAcoes && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="text-center text-muted">
                {mensagemVazia}
              </td>
            </tr>
          )}
          {data.map((item, indice) => (
            <tr key={item.id ?? indice}>
              {columns.map((coluna) => (
                <td key={coluna.titulo}>{coluna.render(item)}</td>
              ))}
              {temAcoes && (
                <td>
                  <div className="d-flex gap-2">
                    {onEditar && (
                      <Button
                        label="Editar"
                        variant="warning"
                        pequeno
                        onClick={() => onEditar(item)}
                      />
                    )}
                    {onExcluir && (
                      <Button
                        label="Excluir"
                        variant="danger"
                        pequeno
                        onClick={() => onExcluir(item)}
                      />
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}