import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { District } from "./district";

@Entity("divisions")
export class Division {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  bn_name!: string;

  @OneToMany(() => District, (district) => district.division, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  districts!: District[];

  @Column({ nullable: true })
  latitude!: string;

  @Column({ nullable: true })
  longitude!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
