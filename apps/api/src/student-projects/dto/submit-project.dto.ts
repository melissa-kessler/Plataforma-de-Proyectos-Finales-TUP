import { Equals } from 'class-validator';

/** Envio del proyecto a revision. */
export class SubmitProjectDto {
  @Equals(true, {
    message: 'Tenés que aceptar la declaración de autoría y la autorización de publicación',
  })
  acceptAuthorship: boolean;
}