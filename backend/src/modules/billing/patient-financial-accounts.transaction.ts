import { runInTransaction, type TransactionClient } from "../../database/transaction";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";

export type PatientFinancialAccountRepositoryFactory = (
  client?: TransactionClient
) => PatientFinancialAccountsRepository;

export type PatientFinancialAccountTransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export type PatientFinancialAccountTransactionOperation<TResult> = (
  repository: PatientFinancialAccountsRepository
) => Promise<TResult>;

export class PatientFinancialAccountTransactionOrchestrator {
  public constructor(
    private readonly repositoryFactory: PatientFinancialAccountRepositoryFactory,
    private readonly transactionRunner: PatientFinancialAccountTransactionRunner = runInTransaction
  ) {}

  public run<TResult>(
    operation: PatientFinancialAccountTransactionOperation<TResult>
  ): Promise<TResult> {
    return this.transactionRunner((client) => operation(this.repositoryFactory(client)));
  }
}
