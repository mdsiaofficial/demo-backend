import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToMany,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToOne,
} from "typeorm";
import { District } from "./district";

@Entity("subdistricts")
export class Subdistrict {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  bn_name!: string;

  // Relationship with District entity
  @ManyToOne(() => District, (district) => district.subdistricts, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "district_id" }) // Explicit join column
  district!: District;

  @Column({ nullable: true })
  latitude!: string;

  @Column({ nullable: true })
  longitude!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
