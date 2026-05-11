/*
Create a fastify listener.          TODO
Create a logger                     TODO
Run code when a port is hit.        TODO
Return website when visited.        TODO
*/

import { DataBasic } from './datamip'
import fastify from 'fastify';
// Two listeners for API and WEB
const data = new DataBasic()
const webServer = fastify({ logger: false });
const apiServer = fastify({ logger: false });

webServer.get('/', async (req, res) => {
    // Here is just basic logic for returning thing
    return "Hey. Got shit running here";
});

// --- Port 8080: Machine Logic ---
apiServer.post('/verify', async (req, reply) => {
    const { user: identifier } = req.body as { user: string | number };



    if (identifier === undefined) {
        return reply.status(400).send({ error: "No user identifier provided" });
    }

    const foundUser = data.getUser(identifier);

    if (!foundUser) {
        return { verified: false, message: `User not found for: ${identifier}` };
    }



    const certificates = data.getUserCertificates(foundUser.id);

    return { 
        verified: true, 
        userData: {
            ...foundUser,
            certificates: certificates // Now the client sees everything
        } 
    };
});

// --- Start both "Ears" ---
const start = async () => {
    try {
        await webServer.listen({ port: 3000 });
        await apiServer.listen({ port: 8080 });
        console.log('Got things running. Port 8080 is API port 3000 is WEB. Touch neither');
    } catch (err) {
        process.exit(1);
    }
};

start();