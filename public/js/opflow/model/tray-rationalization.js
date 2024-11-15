define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function trayRationalization() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayRationalization: function (successCallback) {
            opflowXhr.get(
                '/api/trayproposal/trayRationalization',
                {
                },
                successCallback
            );
        },

        getProposedTrays: function(successCallback) {
            opflowXhr.get(
                '/api/trayproposal/proposedTray',
                {
                },
                successCallback
            );
        },

        getManageProposedTray: function(trayProposalId, overlapPcnt, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/proposedTray/' + trayProposalId + '?' + $.param({
                    overlapPcnt: overlapPcnt
                }),
                {
                },
                successCallback
            );
        },

        getImplementationSteps: function (target, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/implementation?' + $.param({
                    target: target
                }),
                {
                },
                successCallback
            );
        },

        getImplementationAttachment: function (attachmentId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/implementationAttachment?' + $.param({
                    attachmentId: attachmentId
                }),
                {
                },
                successCallback
            );
        },

        deleteImplementationAttachment: function (attachmentId, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/implementationAttachment?' + $.param({
                    attachmentId: attachmentId
                }),
                {
                },
                successCallback
            );
        },

        getDashboardExport: function (successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/dashboard/csv',
                {
                },
                successCallback
            );
        },

        getProposedTrayExport: function(trayProposalId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/trayproposal/proposedTray/csv',
                {
                    trayProposalId: trayProposalId,
                    type: type
                },
                successCallback
            );
        },

        getScheduling: function (successCallback) {
            opflowXhr.get(
                '/api/trayproposal/trayScheduling',
                {
                },
                successCallback
            );
        },

        getCaseProfile: function (caseProfileId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/caseProfile',
                {
                    caseProfileId: caseProfileId
                },
                successCallback
            );
        },

        getCaseProfiles: function (successCallback) {
            opflowXhr.get(
                '/api/trayproposal/caseProfiles',
                {
                },
                successCallback
            );
        },

        getSurgeryCaseProfiles: function (surgeryId, trayProposalId, trayGroupId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/caseProfiles',
                {
                    surgeryId: surgeryId,
                    trayProposalId: trayProposalId,
                    trayGroupId: trayGroupId
                },
                successCallback
            );
        },

        updateCaseProfile: function (caseProfileId, profileName, profileType, questions, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/caseProfile/' + caseProfileId,
                {
                    profileName: profileName,
                    profileType: profileType,
                    questions: questions
                },
                successCallback
            );
        },

        updateConsolidationPlan: function (proposals, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/consolidationPlan',
                {
                    Proposals: proposals
                },
                successCallback
            );
        },

        updateScheduleRules: function (surgeon, category, startDate, endDate, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/scheduleRules',
                {
                    surgeon: surgeon,
                    category: category,
                    startDate: startDate,
                    endDate: endDate
                },
                successCallback
            );

        },

        updateTrayProposalRep: function (trayProposalId, ignoreFlag, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/rep/' + trayProposalId,
                {
                    ignore: ignoreFlag
                },
                successCallback
            );
        },

        updateTrayProposalLog: function (trayProposalLogId,
            requestor, audience, changeType, changeDescription, affectedItems, changeDate,
            comments, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/log/' + trayProposalLogId,
                {
                    Requestor: requestor,
                    Audience: audience,
                    ChangeType: changeType,
                    ChangeDescription: changeDescription,
                    AffectedItems: affectedItems,
                    ChangeDate: changeDate,
                    Comments: comments
                },
                successCallback
            );
        },

        getTrayProposalLog: function (trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/log/' + trayProposalId,
                {
                },
                successCallback
            );
        },

        getTrayProposalLogExport: function (trayProposalId, logId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/log/csv/' + trayProposalId + '/' + logId,
                {
                },
                successCallback
            );
        },

        insertCaseProfile: function (profileName, profileType, questions, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/caseProfile',
                {
                    profileName: profileName,
                    profileType: profileType,
                    questions: questions
                },
                successCallback
            );
        },

        getSchedulingExport: function (trayProposalId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/trayScheduling/csv/' + trayProposalId,
                {
                },
                successCallback
            );
        },

        getSchedulingHistory: function (caseProfileId, vendorId, surgeonId, trayProposalId, categoryId, questionId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/trayScheduleHistory',
                {
                    caseProfileId: caseProfileId,
                    vendorId: vendorId,
                    surgeonId: surgeonId,
                    trayProposalId: trayProposalId,
                    categoryId: categoryId,
                    questionId: questionId
                },
                successCallback
            );
        },

        updateSurgeonPreference: function (preferenceId, preferenceName, surgeonId, caseProfileId, trayGroupId, comments, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/surgeonPreference?' + $.param({
                    preferenceId: preferenceId
                }),
                {
                    preferenceName: preferenceName,
                    surgeonId: surgeonId,
                    caseProfileId: caseProfileId,
                    trayGroupId: trayGroupId,
                    comments: comments
                },
                successCallback
            );
        },

        getStatusLog: function(trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/statusLog/' + trayProposalId,
                {
                },
                successCallback
            );
        },

        getCardOverlap: function(trayProposalId, overlapPcnt, orderBy, sortBy, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/cardOverlap/' + trayProposalId,
                {
                    overlapPcnt: overlapPcnt,
                    orderBy: orderBy,
                    sortBy: sortBy
                },
                successCallback
            );
        },

        putCardListExport: function(trayProposalId, trays, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/cardList/' + trayProposalId,
                {
                    Trays: trays
                },
                successCallback
            );
        },

        getCardListExport: function(trayProposalId, trays, successCallback) {
            opflowXhr.putFileRequest(
                '/api/trayproposal/cardList/csv/' + trayProposalId,
                {
                    Trays: trays
                },
                successCallback
            );
        },

        getTrayAuditExport: function(trayProposalId, filter, startDate, endDate, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/trayAudit/csv?' + $.param({
                    trayProposalId: trayProposalId,
                    filter: filter,
                    startDate: startDate,
                    endDate: endDate
                }),
                {
                },
                successCallback
            );
        },

        getTrayAuditInstructions: function (successCallback) {
            opflowXhr.get(
                '/api/document/auditProtocol',
                {},
                successCallback
            );
        },

        getProposedTrayDetail: function(trayProposalId, trayIds, successCallback) {
            opflowXhr.putFileRequest(
                '/api/trayproposal/proposedTrayDetail/csv',
                {
                    TrayProposalID: trayProposalId,
                    TrayIDs: trayIds
                },
                successCallback
            );
        },

        getTraySummary: function(trayProposalId, successCallback) {
            opflowXhr.getFile(
                '/api/analytics/traySummary/' + trayProposalId,
                {
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        getCaseSchedule: function (surgeonId, trayProposalId, startDate, endDate, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/traySchedule',
                {
                    surgeonId: surgeonId,
                    trayProposalId: trayProposalId,
                    startDate: startDate,
                    endDate: endDate
                },
                successCallback
            );
        },

        getSurgeryTraySchedule: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/surgeryTraySchedule',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },
        
        getTraySummaryAnalytics: function(trayProposalId, specialtyId, trayId, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayAnalyticSummary/' + trayProposalId,
                {
                    SpecialtyId: specialtyId,
                    TrayId: trayId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        getTrayApproval: function(trayProposalId, typeId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/trayApproval/' + trayProposalId,
                {
                    typeId: typeId
                },
                successCallback
            );
        },

        getTrayPhoto: function (trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/trayPhoto/' + trayProposalId,
                {
                },
                successCallback
            );
        },

        getTrayPhotoBytes: function (trayProposalId, successCallback) {
            opflowXhr.withErrorHandler(
                'get',
                '/api/image/trayPhoto/' + trayProposalId,
                {
                },
                successCallback,
                successCallback
            );
        },

        getOrgChartBytes: function (type, id, successCallback) {
            opflowXhr.withErrorHandler(
                'get',
                '/api/image/orgChart?' + $.param({
                    type: type,
                    id: id
                }),
                {
                },
                successCallback,
                successCallback
            );
        },

        putTrayPhoto: function (trayProposalId, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/trayproposal/trayPhoto/' + trayProposalId,
                filePayload,
                successCallback
            );
        },

        rotateTrayPhoto: function (trayProposalId, direction, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/rotateTrayPhoto/' + trayProposalId + '?' + $.param({
                    direction: direction
                }),
                {
                },
                successCallback
            );
        },

        deleteTrayPhoto: function (trayProposalId, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/trayPhoto/' + trayProposalId,
                {},
                successCallback
            );
        },

        searchCases: function (trayProposalId, surgeonUserId, specialtyId, trayId, cardId, priority, roomGroupId, beginDate, endDate, target, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/searchCases',
                {
                    trayProposalId : trayProposalId,
                    surgeonUserId: surgeonUserId,
                    specialtyId: specialtyId,
                    trayId: trayId,
                    cardId: cardId,
                    priority: priority,
                    roomGroupId: roomGroupId,
                    beginDate: beginDate,
                    endDate: endDate,
                    target: target
                },
                successCallback
            );
        },
        
        trayRationalizationConfig: function (trayProposalId, specialties, trays, surgeons, cards, cptCode, questions, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationConfig?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Specialties: specialties,
                    Trays: trays,
                    Surgeons: surgeons,
                    Cards: cards,
                    CptCode: cptCode,
                    Questions: questions
                },
                successCallback
            );
        },
        
        trayRationalizationCompare: function (comparisons, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationCompare',
                {
                    Comparisons: comparisons
                },
                successCallback
            );
        },

        getTrayRationalizationCompareCsv: function (comparisons, successCallback) {
            opflowXhr.putFileRequest(
                '/api/trayproposal/trayRationalizationCompare/csv',
                {
                    Comparisons: comparisons
                },
                successCallback
            );
        },
        
        trayRationalizationDetail: function (trayProposalId, rollup, trayIds, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationDetail',
                {
                    TrayProposalId: trayProposalId,
                    Rollup: rollup,
                    TrayIDs: trayIds
                },
                successCallback
            );
        },
        
        trayRationalizationOverlap: function (trayProposalId, trays, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationOverlap?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Trays: trays
                },
                successCallback
            );
        },

        exportTrayRationalizationOverlap: function (trayProposalId, trays, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationOverlap/csv?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Trays: trays
                },
                successCallback
            );
        },
        
        addCaseAudit: function (trayProposalId, surgeries, target, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/caseAudit?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Surgeries: surgeries,
                    Target: target
                },
                successCallback
            );
        },

        putApproval: function (trayProposalId, typeId, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/trayproposal/trayApproval/' + trayProposalId + '/' + typeId,
                filePayload,
                successCallback
            );
        },

        putImplementation: function (target, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/trayproposal/implementation?' + $.param({
                    target: target
                }),
                filePayload,
                successCallback
            );
        },

        putOrgChart: function (type, tray, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/trayproposal/orgChart?' + $.param({
                    type: type,
                    tray: tray
                }),
                filePayload,
                successCallback
            );
        },

        deleteOrgChart: function (type, id, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/orgChart?' + $.param({
                    type: type,
                    id: id
                }),
                {},
                successCallback
            );
        },
        
        updateCaseAudit: function (trayProposalId, surgeryId, scrubTechUserId, target, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/caseAudit?' + $.param({
                    trayProposalId: trayProposalId,
                    surgeryId: surgeryId,
                    scrubTechUserId: scrubTechUserId,
                    target: target
                }),
                {
                },
                successCallback
            );
        },
        
        deleteCaseAudit: function (trayProposalId, surgeryId, target, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/caseAudit?' + $.param({
                    trayProposalId: trayProposalId,
                    surgeryId: surgeryId,
                    target: target
                }),
                {
                },
                successCallback
            );
        },
        
        surgeonCards: function (surgeons, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/surgeonCards',
                {
                    Surgeons: surgeons
                },
                successCallback
            );
        },

        updateTraySchedule: function (scheduleId, supplies, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/traySchedule?' + $.param({
                    scheduleId: scheduleId
                }),
                {
                    Supplies: supplies
                },
                successCallback
            );
        },

        updateTrayProposal: function (trayProposalId, trayName, status, vendorId, specialtyId, phaseId, customized,
            cardCategories, trayGroups, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/proposedTray?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    TrayName: trayName,
                    VendorID: vendorId,
                    SpecialtyID: specialtyId,
                    PhaseID: phaseId,
                    Customized: customized,
                    Status: status,
                    CardCategories: cardCategories,
                    TrayGroups: trayGroups
                },
                successCallback
            );
        },

        updateTrayGroup: function (trayGroupId, trayGroup, trays, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayGroup',
                {
                    TrayGroupID: trayGroupId,
                    TrayGroup: trayGroup,
                    Trays: trays
                },
                successCallback
            );
        },

        deleteTrayProposal: function(trayProposalId, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/proposedTray?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                },
                successCallback
            );
        },

        addProposedTrayItems: function(trayProposalId, trayName, specialtyId, customized, instruments, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/proposedTray?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    SpecialtyID: specialtyId,
                    Customized: customized,
                    TrayName: trayName,
                    Instruments: instruments
                },
                successCallback
            );
        },

        addComparableInstrument: function (trayProposalId, instrumentId, comparableInstrumentId, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/comparableInstrument?' + $.param({
                    trayProposalId: trayProposalId,
                    instrumentID: instrumentId,
                    comparableInstrumentID: comparableInstrumentId
                }),
                {
                },
                successCallback
            );
        },

        deleteComparableInstrument: function (trayProposalId, instrumentId, comparableInstrumentId, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/comparableInstrument?' + $.param({
                    trayProposalId: trayProposalId,
                    instrumentID: instrumentId,
                    comparableInstrumentID: comparableInstrumentId
                }),
                {
                },
                successCallback
            );
        },

        updateScheduleCase: function (surgeryId, trays, caseProfiles, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/traySchedule?' + $.param({
                    surgeryId: surgeryId
                }),
                {
                    trays: trays,
                    caseProfiles: caseProfiles
                },
                successCallback
            );
        },

        assignCaseProfile: function (surgeryId, caseProfileId, questions, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/surgeryCaseProfile?' + $.param({
                    surgeryId: surgeryId,
                    caseProfileId: caseProfileId
                }),
                {
                    Questions: questions
                },
                successCallback
            );
        },

        getCommunicationTeam: function (trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/communicationTeam',
                {
                    trayProposalId: trayProposalId
                },
                successCallback
            );
        },

        getCommunicationHistory: function (trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/communicationHistory',
                {
                    trayProposalId: trayProposalId
                },
                successCallback
            );
        },

        getCommunicationSummary: function (phaseId, trayProposalIds, specialtyIds, userIds, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/communication',
                {
                    phaseId: phaseId,
                    trayProposalIds: trayProposalIds,
                    specialtyIds: specialtyIds,
                    userIds: userIds
                },
                successCallback
            );
        },

        updateCommunicationHistory: function (phase, activity, tray, sentDate, audience, method, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/communicationHistory',
                {
                    phase: phase,
                    activity: activity,
                    tray: tray,
                    sentDate: sentDate,
                    audience: audience,
                    method: method
                },
                successCallback
            );
        },

        updateCommunicationComments: function (historyId, comments, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/communicationComments?' + $.param({
                    historyId: historyId
                }),
                {
                    comments: comments
                },
                successCallback
            );
        },

        updateCommunicationStatus: function (trayProposalId, status, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/communicationStatus?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    status: status
                },
                successCallback
            );
        },

        updateCommunicationRoles: function (trayProposalId, ownerId, approvers, users, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/communicationRoles?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    ownerId: ownerId,
                    approvers: approvers,
                    users: users
                },
                successCallback
            );
        },

        sendTrayNotification: function (trayProposalId, users, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/communication?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    users: users
                },
                successCallback
            );
        },

        updateProposedTrayDashboard: function (trayProposalId, deploymentStatus,
            instances, countCompleteDate, auditCompleteDate, trayChangesDate, comments, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/proposedTrayDashboard?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    DeploymentStatus: deploymentStatus,
                    Instances: instances,
                    CountComplete: countCompleteDate,
                    AuditComplete: auditCompleteDate,
                    TrayChanges: trayChangesDate,
                    Comments: comments
                },
                successCallback
            );

        },

        updateProposedTrayInstances: function (trayProposalId, updates, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/proposedTrayInstances?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Updates: updates
                },
                successCallback
            );
        },

        updateProposedTrayItems: function(trayProposalId, instruments, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/proposedTrayInstruments?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Instruments: instruments
                },
                successCallback
            );
        },

        updateProposedTrayQuantities: function(trayProposalId, instruments, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/proposedTrayQuantities?' + $.param({
                    trayProposalId: trayProposalId
                }),
                {
                    Instruments: instruments
                },
                successCallback
            );
        },

        updateTrayAuditDetails: function(trayProposalId, audits, target, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/auditDetails?' + $.param({
                    target: target,
                    trayProposalId: trayProposalId
                }),
                {
                    Audits: audits
                },
                successCallback
            );
        },

        deleteProposedTrayItem: function(trayProposalId, instrumentId, successCallback) {
            opflowXhr.delete(
                '/api/trayproposal/proposedTrayInstruments?' + $.param({
                    trayProposalId: trayProposalId,
                    instrumentId: instrumentId
                }),
                {
                },
                successCallback
            );
        },

        getAuditSummary: function(auditType, trayId, specialtyId, startDate, endDate, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/auditSummary',
                {
                    auditType: auditType,
                    trayId: trayId,
                    specialtyId: specialtyId,
                    startDate: startDate,
                    endDate: endDate
                },
                successCallback
            );
        }
    };
});