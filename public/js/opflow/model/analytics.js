define([
    'jquery',
    'opflow/model/opflowxhr'
], function(
    $,
    opflowXhr
    ) {

    // Private members
    function analytics() {
        return {
        };
    }

    // Public API
    return {
        getReports: function(successCallback) {
            opflowXhr.get(
                '/api/analytics',
                {
                },
                successCallback
            );
        },

        countSummary: function (specialtyId, surgeonId, roomGroupId, cardId, cardCategoryId, trayId, cardType, order, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/countSummary',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    roomGroupId: roomGroupId,
                    cardId: cardId,
                    cardCategoryId: cardCategoryId,
                    trayId: trayId,
                    cardType: cardType,
                    order: order,
                    group: group
                },
                successCallback
            );
        },

        countSampleDispersion: function (countType, specialtyId, surgeonId,
            trayId, itemId, cardCategoryId, startDate, endDate, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/countSampleDispersion',
                {
                    countType: countType,
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    itemId: itemId,
                    cardCategoryId: cardCategoryId,
                    startDate: startDate,
                    endDate: endDate,
                    group: group
                },
                successCallback
            );
        },

        procedureMix: function (specialtyId, surgeonId,
            trayId, itemId, cardCategoryId, successCallback) {
            opflowXhr.post(
                '/api/analytics/procedureMix',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    itemId: itemId,
                    cardCategoryId: cardCategoryId,
                },
                successCallback
            );
        },

        trayProcedureMix: function (specialtyId, surgeonId,
            trayId, cardCategoryId, metricId, minTray, trayTypeId, vendorTray, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayProcedureMix',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    cardCategoryId: cardCategoryId,
                    metricId: metricId,
                    minTray: minTray,
                    trayTypeId: trayTypeId,
                    vendorTray: vendorTray
                },
                successCallback
            );
        },

        supplyCount: function (specialtyId, surgeonId, cardId, cardCategoryId, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplyCount',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    cardId: cardId,
                    cardCategoryId: cardCategoryId,
                    group: group
                },
                successCallback
            );
        },

        countDistribution: function (specialtyId, surgeonId, cardId, cardCategoryId, minCost,
            cardFilter, surgeonFilter, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/countDistribution',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    cardId: cardId,
                    cardCategoryId: cardCategoryId,
                    minCost: minCost,
                    cardFilter: cardFilter,
                    surgeonFilter: surgeonFilter,
                    group: group
                },
                successCallback
            );
        },

        trayConsolidation: function (specialtyId, trayId, maxSize, minCards, minConsolidationInstances, minTargetInstances,
            overlap, reallocation, effect, procedureGroup, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayConsolidation',
                {
                    specialtyId: specialtyId,
                    trayId: trayId,
                    maxSize: maxSize,
                    minCards: minCards,
                    minConsolidationInstances: minConsolidationInstances,
                    minTargetInstances: minTargetInstances,
                    overlap: overlap,
                    reallocation: reallocation,
                    effect: effect,
                    procedureGroup: procedureGroup,
                    group: group
                },
                successCallback
            );
        },

        trayReductionSummary: function (specialtyId, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayReductionSummary',
                {
                    specialtyId: specialtyId,
                    
                },
                successCallback
            );
        },

        trayRationalization: function (specialtyId, surgeonId, trayId, trayTypeId, vendorTray, cardCategoryId,
            cardId, metricId, minSize, order,
            fieldCase, fieldInstrument, fieldUsage, fieldTray, answers, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayRationalization',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    trayTypeId: trayTypeId,
                    vendorTray: vendorTray,
                    cardCategoryId: cardCategoryId,
                    cardId: cardId,
                    metricId: metricId,
                    minSize: minSize,
                    order: order,
                    fieldCase: fieldCase,
                    fieldInstrument: fieldInstrument,
                    fieldUsage: fieldUsage,
                    fieldTray: fieldTray,
                    answers: answers
                },
                successCallback
            );
        },

        vendorTrayRationalization: function (specialtyId, surgeonId, trayId, cardCategoryId, minSize,
            startDate, endDate, caseProfileId, questionId, answerId, metricId, order,
            fieldCase, fieldInstrument, fieldUsage, fieldTray, successCallback) {
            opflowXhr.post(
                '/api/analytics/vendorTrayRationalization',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    cardCategoryId: cardCategoryId,
                    minSize: minSize,
                    startDate,
                    endDate,
                    caseProfileId,
                    questionId,
                    answerId,
                    metricId,
                    order: order,
                    fieldCase: fieldCase,
                    fieldInstrument: fieldInstrument,
                    fieldUsage: fieldUsage,
                    fieldTray: fieldTray
                },
                successCallback
            );
        },

        oppSummaryReport: function (procedureProfileId,
            specialtyId, procedureId, surgeonId, metricId, successCallback) {
            opflowXhr.post(
                '/api/analytics/oppSummary',
                {
                    ProcedureProfileId: procedureProfileId,
                    SpecialtyID: specialtyId,
                    ProcedureID: procedureId,
                    SurgeonID: surgeonId,
                    MetricID: metricId
                },
                successCallback
            );
        },

        trayScope: function(specialtyId, surgeonId, trayId, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayScope',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    group: group
                },
                successCallback
            );
        },

        instrumentUsage: function(specialtyId, surgeonId, categoryId, procedureId, cpt, trayId, instrumentId, order, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/instrumentUsage',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CategoryID: categoryId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    InstrumentID: instrumentId,
                    Cpt: cpt,
                    Order: order,
                    Group: group
                },
                successCallback
            );
        },

        instrumentUsageDistribution: function (trayId, instrumentId, successCallback) {
            opflowXhr.post(
                '/api/analytics/instrumentUsageDistribution',
                {
                    TrayID: trayId,
                    InstrumentID: instrumentId,
                    Order: 'instrument',
                    Group: 't'
                },
                successCallback
            );
        },

        disposableUsage: function (specialtyId, surgeonId, cardId, cardCategoryId, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/disposableUsage',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    CardCategoryID: cardCategoryId,
                    Order: order
                },
                successCallback
            );
        },

        trayConcordanceReport: function (specialtyId, surgeonId, procedureId, trayId,
            trayTypeId, vendorTray, cardCategoryId, cardId, metricId,
            instruments, roomGroupId, showMax, label, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayConcordanceReport',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    TrayTypeID: trayTypeId,
                    vendorTray: vendorTray,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    MetricID: metricId,
                    Instruments: instruments,
                    RoomGroupID: roomGroupId,
                    ShowMax: showMax,
                    Label: label,
                    Order: order
                },
                successCallback
            );
        },

        supplyConcordanceReport: function (specialtyId, surgeonId, procedureId,
            trayId, cardCategoryId, cardId, instruments, label, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplyConcordanceReport',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    Instruments: instruments,
                    Label: label,
                    Order: order
                },
                successCallback
            );
        },

        vendorTrayConcordanceReport: function (specialtyId, surgeonId, procedureId, trayId,
            trayTypeId, vendorTray, cardCategoryId, cardId, metricId,
            instruments, caseProfileId, questionId, answerId, order, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/vendorTrayConcordanceReport',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    TrayTypeID: trayTypeId,
                    vendorTray: vendorTray,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    MetricID: metricId,
                    Instruments: instruments,
                    caseProfileId,
                    questionId,
                    answerId,
                    order,
                    group
                },
                successCallback
            );
        },

        supplyWaste: function(startDate, endDate, specialtyId, surgeonId, cardId, itemId, minCost, minOpen, minHold, groupBy, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplyWaste',
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    Group: groupBy
                },
                successCallback
            );
        },

        serviceLineReview: function (startDate, endDate, specialtyId, surgeonId, cardId, itemId,
            cardCategoryId, minCost, minOpen, minHold,
            fieldAll, fieldWaste, fieldOver, fieldUnder,
            groupBy, successCallback) {
            opflowXhr.post(
                '/api/analytics/serviceLineReview',
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    CardCategoryID: cardCategoryId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    FieldAll: fieldAll,
                    FieldWaste: fieldWaste,
                    FieldOver: fieldOver,
                    FieldUnder: fieldUnder,
                    Group: groupBy
                },
                successCallback
            );
        },

        supplyOpen: function (startDate, endDate, specialtyId, surgeonId, cardId, itemId, cardCategoryId, minCost, minOpen, minHold,
            fieldAll, fieldWaste, fieldOver, fieldUnder, groupBy, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplyOpen',
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    CardCategoryID: cardCategoryId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    FieldAll: fieldAll,
                    FieldWaste: fieldWaste,
                    FieldOver: fieldOver,
                    FieldUnder: fieldUnder,
                    Group: groupBy
                },
                successCallback
            );
        },

        supplyUsageVariance: function (specialtyId, surgeonId, cardId, itemId, minCost, minOpen, minHold, groupBy, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplyUsageVariance',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    Group: groupBy
                },
                successCallback
            );
        },

        supplyCost: function (specialtyId, surgeonId, cardCatgoryId, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplyCost',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardCategoryID: cardCatgoryId
                },
                successCallback
            );
        },

        supplySavings: function (specialtyId, cardCatgoryId, surgeonId, itemId, successCallback) {
            opflowXhr.post(
                '/api/analytics/supplySavings',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardCategoryID: cardCatgoryId,
                    ItemID: itemId
                },
                successCallback
            );
        },

        cardRedundancy: function(specialtyId, surgeonId, cardId, minQty, redundancy, successCallback) {
            opflowXhr.post(
                '/api/analytics/cardRedundancy',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    MinQty: minQty,
                    Redundancy: redundancy
                },
                successCallback
            );
        },

        procedureRedundancy: function (specialtyId, surgeonId, procedureId, cardId, minQty, redundancy, successCallback) {
            opflowXhr.post(
                '/api/analytics/procedureRedundancy',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    CardID: cardId,
                    MinQty: minQty,
                    Redundancy: redundancy
                },
                successCallback
            );
        },

        excessInventory: function(specialtyId, proposedTrayId, trayStatus, trayPhaseId, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/excessInventory',
                {
                    SpecialtyID: specialtyId,
                    ProposedTrayID: proposedTrayId,
                    TrayStatus: trayStatus,
                    TrayPhaseID: trayPhaseId,
                    Group: group
                },
                successCallback
            );
        },

        countSummaryExport: function(specialtyId, surgeonId, roomGroupId, cardId, cardCategoryId, trayId, cardType, order, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/countSummary/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    roomGroupId: roomGroupId,
                    cardId: cardId,
                    cardCategoryId: cardCategoryId,
                    trayId: trayId,
                    cardType: cardType,
                    order: order,
                    group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        countSampleDispersionExport: function (countType, specialtyId, surgeonId, trayId, itemId,
            cardCategoryId, startDate, endDate, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/countSampleDispersion/' + type,
                {
                    countType: countType,
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    itemId: itemId,
                    cardCategoryId: cardCategoryId,
                    startDate: startDate,
                    endDate: endDate,
                    group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        procedureMixExport: function (specialtyId, surgeonId, trayId, itemId,
            cardCategoryId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/procedureMix/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    itemId: itemId,
                    cardCategoryId: cardCategoryId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        trayProcedureMixExport: function (specialtyId, surgeonId, trayId, 
            cardCategoryId, metricId, minTray, trayTypeId, vendorTray,
            type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayProcedureMix/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    cardCategoryId: cardCategoryId,
                    metricId: metricId,
                    minTray: minTray,
                    trayTypeId: trayTypeId,
                    vendorTray: vendorTray,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplyCountExport: function (specialtyId, surgeonId, cardId, cardCategoryId, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplyCount/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    cardId: cardId,
                    cardCategoryId: cardCategoryId,
                    group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        countDistributionExport: function (specialtyId, surgeonId, cardId, cardCategoryId, minCost, cardFilter, surgeonFilter, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/countDistribution/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    cardId: cardId,
                    cardCategoryId: cardCategoryId,
                    minCost: minCost,
                    cardFilter: cardFilter,
                    surgeonFilter: surgeonFilter,
                    group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        trayConsolidationExport: function (specialtyId, trayId, maxSize, minCards, minConsolidationInstances, minTargetInstances,
            overlap, reallocation, effect, procedureGroup, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayConsolidation/' + type,
                {
                    specialtyId: specialtyId,
                    trayId: trayId,
                    maxSize: maxSize,
                    minCards: minCards,
                    minConsolidationInstances: minConsolidationInstances,
                    minTargetInstances: minTargetInstances,
                    overlap: overlap,
                    reallocation: reallocation,
                    effect: effect,
                    procedureGroup: procedureGroup,
                    group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        trayReductionSummaryExport: function (specialtyId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayReductionSummary/' + type,
                {
                    specialtyId: specialtyId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())

                },
                successCallback
            );
        },

        trayConsolidationDownload: function (specialtyId, trayId, maxSize,
            minCards, minConsolidationInstances, minTargetInstances, overlap, reallocation, group, exports, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayConsolidationDownload',
                {
                    specialtyId: specialtyId,
                    trayId: trayId,
                    maxSize: maxSize,
                    minCards: minCards,
                    minConsolidationInstances: minConsolidationInstances,
                    minTargetInstances: minTargetInstances,
                    overlap: overlap,
                    reallocation: reallocation,
                    group: group,
                    exports: exports,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        trayRationalizationExport: function (specialtyId, surgeonId, trayId, trayTypeId, vendorTray,
            cardCategoryId, cardId, metricId, minSize, order,
            fieldCase, fieldInstrument, fieldUsage, fieldTray, answers, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayRationalization/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    trayTypeId: trayTypeId,
                    vendorTray: vendorTray,
                    cardCategoryId: cardCategoryId,
                    cardId: cardId,
                    metricId: metricId,
                    minSize: minSize,
                    order: order,
                    fieldCase: fieldCase,
                    fieldInstrument: fieldInstrument,
                    fieldUsage: fieldUsage,
                    fieldTray: fieldTray,
                    answers: answers,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        vendorTrayRationalizationExport: function (specialtyId, surgeonId, trayId, cardCategoryId, minSize,
            startDate, endDate, caseProfileId, questionId, answerId, metricId, type, order,
            fieldCase, fieldInstrument, fieldUsage, fieldTray, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/vendorTrayRationalization/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    cardCategoryId: cardCategoryId,
                    minSize: minSize,
                    startDate,
                    endDate,
                    caseProfileId,
                    questionId,
                    answerId,
                    metricId,
                    order: order,
                    fieldCase: fieldCase,
                    fieldInstrument: fieldInstrument,
                    fieldUsage: fieldUsage,
                    fieldTray: fieldTray,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        oppSummaryReportExport: function (procedureProfileId,
            specialtyId, procedureId, surgeonId, metricId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/oppSummary/' + type,
                {
                    ProcedureProfileId: procedureProfileId,
                    SpecialtyID: specialtyId,
                    ProcedureID: procedureId,
                    SurgeonID: surgeonId,
                    MetricID: metricId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        trayScopeExport: function(specialtyId, surgeonId, trayId, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayScope/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        instrumentUsageExport: function(specialtyId, surgeonId, categoryId, procedureId, cpt, trayId, instrumentId, type, order, group, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/instrumentUsage/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CategoryID: categoryId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    InstrumentID: instrumentId,
                    Cpt: cpt,
                    Order: order,
                    Group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        instrumentUsageDistributionExport: function (trayId, instrumentId, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/instrumentUsageDistribution/' + type,
                {
                    TrayID: trayId,
                    InstrumentID: instrumentId,
                    Order: 'instrument',
                    Group: 't'
                },
                successCallback
            );
        },

        disposableUsageExport: function (specialtyId, surgeonId, cardId, cardCategoryId, type, order, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/disposableUsage/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    CardCategoryID: cardCategoryId,
                    Order: order,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        trayConcordanceReportExport: function (specialtyId, surgeonId, procedureId, trayId,
            trayTypeId, vendorTray, cardCategoryId, cardId, metricId,
            instruments, roomGroupId, showMax, label, order, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/trayConcordanceReport/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    TrayTypeID: trayTypeId,
                    vendorTray: vendorTray,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    MetricID: metricId,
                    Instruments: instruments,
                    RoomGroupID: roomGroupId,
                    ShowMax: showMax,
                    Label: label,
                    Order: order,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplyConcordanceReportExport: function (specialtyId, surgeonId, procedureId,
            trayId, cardCategoryId, cardId, instruments, label, order, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplyConcordanceReport/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    Instruments: instruments,
                    Label: label,
                    Order: order,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        vendorTrayConcordanceReportExport: function (specialtyId, surgeonId, procedureId, trayId,
            trayTypeId, vendorTray, cardCategoryId, cardId, metricId,
            instruments, caseProfileId, questionId, answerId, order, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/vendorTrayConcordanceReport/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    TrayTypeId: trayTypeId,
                    vendorTray: vendorTray, 
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    MetricID: metricId,
                    Instruments: instruments,
                    CaseProfileID: caseProfileId,
                    QuestionID: questionId,
                    AnswerID: answerId,
                    Order: order,
                    Group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplyWasteExport: function(startDate, endDate, specialtyId, surgeonId, cardId, itemId, minCost, minOpen, minHold, groupBy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplyWaste/' + type,
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    Group: groupBy,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        serviceLineReviewExport: function (startDate, endDate, specialtyId, surgeonId, cardId, itemId, cardCategoryId,
            minCost, minOpen, minHold, fieldAll, fieldWaste, fieldOver, fieldUnder,
            groupBy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/serviceLineReview/' + type,
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    CardCategoryID: cardCategoryId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    FieldAll: fieldAll,
                    FieldWaste: fieldWaste,
                    FieldOver: fieldOver,
                    FieldUnder: fieldUnder,
                    Group: groupBy,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplyOpenExport: function (startDate, endDate, specialtyId, surgeonId, cardId, itemId, cardCategoryId, minCost, minOpen, minHold,
            fieldAll, fieldWaste, fieldOver, fieldUnder, groupBy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplyOpen/' + type,
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    CardCategoryID: cardCategoryId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    FieldAll: fieldAll,
                    FieldWaste: fieldWaste,
                    FieldOver: fieldOver,
                    FieldUnder: fieldUnder,
                    Group: groupBy,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplyUsageVarianceExport: function (specialtyId, surgeonId, cardId, itemId, minCost, minOpen, minHold, groupBy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplyUsageVariance/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    ItemID: itemId,
                    MinCost: minCost,
                    MinOpen: minOpen,
                    MinHold: minHold,
                    Group: groupBy,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplyCostExport: function (specialtyId, surgeonId, cardCatgoryId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplyCost/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardCategoryID: cardCatgoryId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        supplySavingsExport: function (specialtyId, cardCatgoryId, surgeonId, itemId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/supplySavings/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardCategoryID: cardCatgoryId,
                    ItemID: itemId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        cardRedundancyExport: function(specialtyId, surgeonId, cardId, minQty, redundancy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/cardRedundancy/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CardID: cardId,
                    MinQty: minQty,
                    Redundancy: redundancy,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        procedureRedundancyExport: function (specialtyId, surgeonId, procedureId, cardId, minQty, redundancy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/procedureRedundancy/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    CardID: cardId,
                    MinQty: minQty,
                    Redundancy: redundancy,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        },

        excessInventoryExport: function(specialtyId, proposedTrayId, trayStatus, trayPhaseId, group, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/analytics/excessInventory/' + type,
                {
                    SpecialtyID: specialtyId,
                    ProposedTrayID: proposedTrayId,
                    TrayStatus: trayStatus,
                    TrayPhaseId: trayPhaseId,
                    Group: group,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        }
    };
});