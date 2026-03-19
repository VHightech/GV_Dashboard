import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const apiClient = axios.create({
    baseURL: `${API_BASE_URL}/api/olconnect`,
    timeout: 15000,
});

const services = [
    { endpoint: '/rest/serverengine/workflow/datamining/getOperations', columnName: 'Data Mapping' },
    { endpoint: '/rest/serverengine/workflow/contentcreation/getOperations', columnName: 'Content Creation' },
    { endpoint: '/rest/serverengine/workflow/jobcreation/getOperations', columnName: 'Job Creation' },
    { endpoint: '/rest/serverengine/workflow/outputcreation/getOperations', columnName: 'Output Creation' },
];

// Mappa subTask -> Stage corretto
const getStageFromSubTask = (subTask) => {
    if (!subTask) return null;
    const task = subTask.toLowerCase();

    if (task.includes('data') || task.includes('mapping') || task.includes('estrazione')) {
        return 'Data Mapping';
    }
    if (task.includes('contenuto') || task.includes('content')) {
        return 'Content Creation';
    }
    if (task.includes('job') || task.includes('lavoro')) {
        return 'Job Creation';
    }
    if (task.includes('output') || task.includes('uscita')) {
        return 'Output Creation';
    }
    if (task.includes('operazione') || task.includes('operation')) {
        return 'Job Creation'; // Default per "Creazione operazione"
    }

    return null;
};

export const useOlStatus = (refreshInterval = 3000, finishedExpiry = 60000) => {
    const [processes, setProcesses] = useState([]);
    const [serviceStates, setServiceStates] = useState({});
    const [error, setError] = useState(null);
    const [errors, setErrors] = useState([]);  // New: Array for logged errors
    const processRegistry = useRef(new Map());
    const processHistory = useRef(new Map());

    const logError = (serviceName, message) => {
        const newError = { timestamp: Date.now(), service: serviceName, message };
        setErrors(prev => [newError, ...prev].slice(0, 50));  // Keep last 50 errors
    };

    useEffect(() => {
        const fetchDataAndUpdateState = async () => {
            try {
                const responses = await Promise.allSettled(
                    services.map(({ endpoint, columnName }) =>
                        apiClient.get(endpoint).then(res => ({ columnName, data: res.data }))
                    )
                );

                const allActiveOperations = [];
                const currentServiceStates = {};

                responses.forEach((res, index) => {
                    const { columnName } = services[index];

                    if (res.status === 'fulfilled') {
                        const { data } = res.value;
                        if (Array.isArray(data)) {
                            currentServiceStates[columnName] = 'online';
                            data.forEach(job => {
                                allActiveOperations.push({
                                    ...job,
                                    apiSource: columnName
                                });
                            });
                        } else {
                            currentServiceStates[columnName] = 'offline';
                            // Log non-array response as error (possible server error message)
                            const errorMsg = data?.error || data?.message || 'Unexpected non-array response';
                            logError(columnName, errorMsg);
                        }
                    } else {
                        currentServiceStates[columnName] = 'offline';
                        // Log fetch failure
                        logError(columnName, res.reason?.message || 'Fetch failed');
                    }
                });

                const now = Date.now();
                const seenProcessIds = new Set();

                // Grouping and deduplication with aggregation (from previous version)
                const groupedJobs = new Map();
                allActiveOperations.forEach(job => {
                    const keyParts = [
                        job.configId || job.uniqueProcessId || job.jobId || 'unknown',
                        job.templateId || job.template || 'unknown',
                        job.subTask || 'unknown',
                        Math.floor((job.startTime || now) / 5000) * 5000
                    ].join('_');

                    if (!groupedJobs.has(keyParts)) {
                        groupedJobs.set(keyParts, { ...job, subOperations: [job], aggregatedProgress: job.progress || 0 });
                    } else {
                        const existing = groupedJobs.get(keyParts);
                        existing.subOperations.push(job);
                        existing.aggregatedProgress = Math.max(existing.aggregatedProgress, job.progress || 0);
                        existing.subTask = [...new Set([...(existing.subTask ? [existing.subTask] : []), job.subTask])].join(' + ');
                        groupedJobs.set(keyParts, existing);
                    }
                });

                // Process each grouped job (unchanged from previous)
                groupedJobs.forEach((job, key) => {
                    seenProcessIds.add(key);

                    const currentStage = getStageFromSubTask(job.subTask);
                    const templateName = job.template || job.templateId || (job.subTask ? `Main Process: ${job.subTask.split(' + ')[0]}` : 'Unnamed Process');

                    const existingProcess = processRegistry.current.get(key);

                    if (existingProcess && existingProcess.currentStage !== currentStage) {
                        const history = processHistory.current.get(key) || [];
                        history.push({
                            stage: existingProcess.currentStage,
                            timestamp: now,
                            progress: existingProcess.latestOperation?.aggregatedProgress || 0
                        });
                        processHistory.current.set(key, history);
                    }

                    const isMain = true;

                    processRegistry.current.set(key, {
                        id: key,
                        template: templateName,
                        currentStage: currentStage,
                        latestOperation: job,
                        operations: job.subOperations,
                        lastSeen: now,
                        state: 'Active',
                        history: processHistory.current.get(key) || [],
                        isMainProcess: isMain,
                        progress: job.aggregatedProgress
                    });
                });

                // Mark finished (unchanged)
                processRegistry.current.forEach((process, id) => {
                    if (!seenProcessIds.has(id) && process.state === 'Active') {
                        const history = processHistory.current.get(id) || [];
                        history.push({
                            stage: process.currentStage,
                            timestamp: now,
                            progress: 100,
                            completed: true
                        });
                        processHistory.current.set(id, history);

                        processRegistry.current.set(id, {
                            ...process,
                            state: 'Finished',
                            finishedAt: now,
                            expiry: now + finishedExpiry,
                            history: history
                        });
                    }
                });

                // Remove expired (unchanged)
                processRegistry.current.forEach((process, id) => {
                    if (process.state === 'Finished' && process.expiry && now > process.expiry) {
                        processRegistry.current.delete(id);
                        setTimeout(() => processHistory.current.delete(id), 600000);
                    }
                });

                const displayList = Array.from(processRegistry.current.values())
                    .sort((a, b) => {
                        if (a.state !== b.state) {
                            return a.state === 'Active' ? -1 : 1;
                        }
                        return b.lastSeen - a.lastSeen;
                    });

                setProcesses(displayList);
                setServiceStates(currentServiceStates);

                const offlineServices = Object.entries(currentServiceStates)
                    .filter(([_, state]) => state === 'offline')
                    .map(([name, _]) => name);

                if (offlineServices.length > 0) {
                    setError(`Servizi non raggiungibili: ${offlineServices.join(', ')}`);
                } else {
                    setError(null);
                }

            } catch (err) {
                console.error("Errore imprevisto:", err);
                setError(`Errore di connessione: ${err.message}`);

                const errorServiceStates = {};
                services.forEach(({ columnName }) => {
                    errorServiceStates[columnName] = 'offline';
                });
                setServiceStates(errorServiceStates);

                // Log global error
                logError('Global', err.message || 'Unexpected error');
            }
        };

        fetchDataAndUpdateState();
        const intervalId = setInterval(fetchDataAndUpdateState, refreshInterval);
        return () => clearInterval(intervalId);

    }, [refreshInterval, finishedExpiry]);

    const serverState = error ? 'error' : (processes.some(p => p.state === 'Active') ? 'busy' : 'operational');

    return {
        serverState,
        processesToDisplay: processes,
        serviceStates,
        error,
        errors,  // New: Return logged errors
        processHistory: Array.from(processHistory.current.entries())
    };
};