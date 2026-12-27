import body from "../physics/body";
import LeverArm from "../physics/lever-arm";
import { Controller } from "../game/controller";
import Shape from "../shapes/abstract_shape";
import Rectangle from "../shapes/rectangle";
import Wheel from "./wheel";
import Vec from "../../vec";

export default class Cart extends body{

    controller: Controller;
    width: number           = 2;
    height: number          = 0.4;
    chasisMass              = 700;
    engineMaxTorque: number = 200;
    engineMaxAngVel: number = 20;

    chasis: Rectangle = new Rectangle(
        this,
        this.width,
        this.height,
        new Vec(0, 0),
        this.chasisMass,
        0, 
        "lightblue"
    );

    backWheel = new Wheel(
        this,
        0.3,
        new Vec(-0.6, 0),
        15,
        true,
        true
    );

    frontWheel = new Wheel(
        this,
        0.3,
        new Vec(0.6,0),
        15,
        false,
        true
    );

    constructor(controller: Controller, position: Vec){
        super();
        this.controller = controller;
        this.position = position;
    }

    get throttle(): number{
        return this.controller.r2;
    }

    get brake(): number{
        return this.controller.l2;
    }

    get wheels(): Wheel[]{
        return [this.backWheel, this.frontWheel];
    }

    get engAngVel(): number{

        const totAngVel = this.wheels.reduce(
            (sum, wheel) => sum + wheel.angVel,
            0
        )

        return totAngVel / this.wheels.length;
    }

    get engTorque(): number {

        const throttleTorque = -1 * this.throttle * this.engineMaxTorque;
        const engineBraking = (-1 * this.engAngVel / this.engineMaxAngVel) * this.engineMaxTorque;

        return throttleTorque + engineBraking / this.wheels.length;
    }

    update(timeStep: number){
        // read
        const engTorque = this.engTorque;
        const normalForce = this.mass * 9.8

        // calculate


        // write
        this.wheels.forEach(wheel => {
            wheel.update(
                timeStep,
                this.brake,
                engTorque,
                normalForce / this.wheels.length
            );
        });
    }

    get shapes(): Shape[] {
        return [
            this.chasis,
            ...this.wheels
        ]
    }


    get leverArms(): LeverArm[] {
        return this.wheels.map(wheel => wheel.leverArm)
    }

}