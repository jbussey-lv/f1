import Circle from "../shapes/circle";
import Vec from "../../vec";
import { clampAbsolute, zeroIfSignsDiffer } from "../../helper";

export default class Wheel extends Circle{

    // fixed
    static radius: number = 0.3;
    static mass: number = 1.0;
    engineLinked: boolean;
    brakeLinked: boolean;

    // bristle
    bristleDisplacement: number = 0;
    bristleForce: number = 0;
    bristleStiffness: number = 1;
    bristleDamping: number = 1

    // wheel
    angVel: number = 0;
    muStatic: number = 1;

    constructor(
        position: Vec,
        engineLinked: boolean,
        brakeLinked: boolean
    ){
        super(
            Wheel.radius,
            position,
            Wheel.mass
        )
        this.engineLinked = engineLinked;
        this.brakeLinked = brakeLinked;
    }

    get bristleTorque(): number {
        return this.bristleForce * this.radius;
    }

    update(timeStep: number, normalForce: number, engTorq: number, engBrake: number, brake: number){
        const maxStaticFrictionForceMag = this.getMaxStaticFrictionForceMag(normalForce);
        const rollDistance = this.getRollDistance(timeStep);

        this.updateBristleDisplacement(rollDistance, maxStaticFrictionForceMag);
        this.updateBristleForce();

        const bristleTorq = this.bristleDisplacement * 0.01

        const torq = engTorq + engBrake + bristleTorq;

        const angAcc = torq / this.momentOfInertia

        this.angVel += angAcc * timeStep;
        this.ang += this.angVel * timeStep

        console.log(this.ang * 180 / Math.PI);

        // // addative
        // const additiveTorq = engTorq;// + this.bristleTorque

        // // resistive
        // const resistiveTorq = engBrake;

        // const angVelAdditive = this.angVel + additiveTorq / this.momentOfInertia;
        // const angVelresistive = angVelAdditive + resistiveTorq / this.momentOfInertia;

        // this.angVel = zeroIfSignsDiffer(angVelAdditive, angVelresistive);
        // this.ang += this.angVel;
    }

    updateBristleDisplacement(rollDistance: number, maxForceMag: number){

        const newBristleDisplacement = this.bristleDisplacement + rollDistance;
        const maxBristleDisplacement = maxForceMag / this.bristleStiffness;

        this.bristleDisplacement = clampAbsolute(newBristleDisplacement, maxBristleDisplacement);
    }

    updateBristleForce(){
        this.bristleForce = this.bristleDisplacement * this.bristleStiffness;

        // will want to incorprate damping and clamping
    }

    getMaxStaticFrictionForceMag(normalForce: number): number{
        return normalForce * this.muStatic;
    }

    getRollDistance(timestep: number): number{
        return -1 * this.angVel * timestep;
    }


}