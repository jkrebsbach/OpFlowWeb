define([
    'jquery',
    'opflow/model/opflowxhr',
    'opflow/model/users'
], function (
    $,
    opflowXhr,
    users
) {

    // Private members
    function procedureProfile() {
        return {
            CardId: null,
            ProcedureID: null,
            SpecialtyID: null,
            ProcedureDescription: null,
            CardDescription: null
        };
    }

    // Public API
        return {
            getCptCodes: function (successCallback) {
                opflowXhr.get(
                    '/api/procedureProfile/cptCode',
                    {
                    },
                    successCallback
                );
            },

            getProcedureProfiles: function (successCallback) {
                opflowXhr.get(
                    '/api/procedureProfile/procedureProfiles',
                    {
                    },
                    successCallback
                );
            },

            getProcedureProfile: function (procedureProfileId, locationFilter, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfile/' + procedureProfileId,
                    {
                        locationFilter
                    },
                    successCallback
                );
            },

            getProcedureProfileCategories: function (successCallback) {
                opflowXhr.get(
                    '/api/procedureProfile/category',
                    {
                    },
                    successCallback
                );
            },

            getCardCategoriesBySpecialty: function (specialtyId, successCallback) {
                opflowXhr.get(
                    '/api/procedureProfile/cardCategories',
                    {
                        specialtyId
                    },
                    successCallback
                );
            },

            getItems: function (locationFilter, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/items',
                    {
                        locationFilter
                    },
                    successCallback
                );
            },

            getTrayItems: function (trayId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/trayItems',
                    {
                        trayId
                    },
                    successCallback
                );
            },

            postSurgeonPreferences: function (cardId, answers, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/surgeonPreferences?' + $.param({
                        cardId: cardId
                    }),
                    {
                        answers: answers
                    },
                    successCallback
                );
            },

            saveProcedureProfile: function (procedureProfileId, profileName, locationFilter, cardCategories, specialtyId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfile?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        ProfileName: profileName,
                        LocationFilter: locationFilter,
                        CardCategoryID: cardCategories,
                        SpecialtyID: specialtyId
                    },
                    successCallback
                );
            },

            getDashboardComparison: function (procedureProfileId, locationFilter, specialtyId, cardCategoryId, surgeonId, proposalId, group, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/dashboardComparison/' + procedureProfileId,
                    {
                        LocationFilter: locationFilter,
                        SpecialtyID: specialtyId,
                        CardCategoryID: cardCategoryId,
                        SurgeonID: surgeonId,
                        ProposalID: proposalId,
                        Group: group
                    },
                    successCallback
                );
            },

            getProcedureProfileChart: function (procedureProfileId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileChart/' + procedureProfileId,
                    {},
                    successCallback
                );
            },

            getProcedureProfileTrayAlignment: function (procedureProfileId, cardId, trayId, orderBy, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileTrayAlignment/' + procedureProfileId,
                    {
                        CardID: cardId,
                        TrayID: trayId,
                        OrderBy: orderBy
                    },
                    successCallback
                );
            },

            addProcedureProfileFlowStep: function (procedureProfileId, stepId, duration, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/procedureProfileStep?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        stepId: stepId,
                        duration: duration
                    }),
                    {
                    },
                    successCallback
                );
            },

            deleteProcedureProfile: function (procedureProfileId, successCallback) {
                opflowXhr.delete(
                    '/api/procedureProfile/procedureProfile?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                    },
                    successCallback
                );
            },

            deleteProcedureProfileCard: function (procedureProfileId, cardId, successCallback) {
                opflowXhr.delete(
                    '/api/procedureProfile/procedureProfileCard?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        CardID: cardId
                    }),
                    {
                    },
                    successCallback
                );
            },

            deleteProcedureProfileFlowStep: function (procedureProfileId, stepId, successCallback) {
                opflowXhr.delete(
                    '/api/procedureProfile/procedureProfileStep?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        stepId: stepId
                    }),
                    {
                    },
                    successCallback
                );
            },

            updateProcedureProfileFlowSteps: function (procedureProfileId, steps, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileStep?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        steps: steps
                    },
                    successCallback
                );
            },

            addProcedureProfileCpt: function (procedureProfileId, cptCode, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/procedureProfileCpt?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        cptCode: cptCode
                    }),
                    {
                    },
                    successCallback
                );
            },

            addProcedureProfileTray: function (procedureProfileId, trayItemId, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/procedureProfileTray?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        TrayItemId: trayItemId
                    }),
                    {
                    },
                    successCallback
                );
            },

            deleteProcedureProfileCpt: function (procedureProfileId, cptCode, successCallback) {
                opflowXhr.delete(
                    '/api/procedureProfile/procedureProfileCpt?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        cptCode: cptCode
                    }),
                    {
                    },
                    successCallback
                );
            },

            addProcedureProfileTrayGroup: function (procedureProfileId, trayGroupId, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/procedureProfileTrayGroup?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        TrayGroupID: trayGroupId
                    }),
                    {
                    },
                    successCallback
                );
            },

            deleteProcedureProfileTray: function (procedureProfileId, trayItemId, successCallback) {
                opflowXhr.delete(
                    '/api/procedureProfile/procedureProfileTray?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        TrayID: trayItemId
                    }),
                    {
                    },
                    successCallback
                );
            },

            deleteProcedureProfileTrayInstrument: function (procedureProfileId, itemId, trayItemId, successCallback) {
                opflowXhr.delete(
                    '/api/procedureProfile/procedureProfileTrayInstrument?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        ItemID: itemId,
                        TrayItemID: trayItemId
                    }),
                    {
                    },
                    successCallback
                );
            },

            updateProcedureProfile: function (procedureProfileId, name, categoryId, ownerId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileUpdate?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        Name: name,
                        CategoryID: categoryId,
                        OwnerID: ownerId
                    },
                    successCallback
                );
            },

            updateProcedureProfileDashboard: function (procedureProfileId, locationFilter, cards, trays, proposals, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileDashboard?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        locationFilter: locationFilter,
                        cards: cards,
                        trays: trays,
                        proposals: proposals
                    },
                    successCallback
                );
            },

            updateProcedureProfileCard: function (procedureProfileId, cardId, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/procedureProfileCard?' + $.param({
                        ProcedureProfileID: procedureProfileId,
                        CardID: cardId
                    }),
                    {
                    },
                    successCallback
                );
            },

            updateProcedureProfileCardList: function (procedureProfileId, cardId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileCardList?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        CardID: cardId
                    },
                    successCallback
                );
            },

            updateProcedureProfileItem: function (procedureProfileId, items, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/procedureProfileItem?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        Items: items
                    },
                    successCallback
                );
            },

            updateProcedureProfileTrayInstrument: function (procedureProfileId, items, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileTrayInstrument?' + $.param({
                        ProcedureProfileID: procedureProfileId
                    }),
                    {
                        Items: items
                    },
                    successCallback
                );
            },

            updateProcedureProfileCategory: function (categoryId, categoryName, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/category?' + $.param({
                        CategoryID: categoryId,
                        CategoryName: categoryName
                    }),
                    {
                    },
                    successCallback
                );
            },

            downloadImportSample: function (successCallback) {
                opflowXhr.getFile(
                    '/api/administration/sample/3',
                    {
                    },
                    successCallback
                );
            },

            importTrayCsv: function (procedureProfileId, filePayload, successCallback) {
                opflowXhr.putFile(
                    '/api/procedureProfile/trayImportCsv?' + $.param(
                        {
                            procedureProfileId: procedureProfileId
                        }),
                    filePayload,
                    successCallback
                );
            },

            trayRequestEmail: function (procedureProfileId, emails, successCallback) {
                opflowXhr.put(
                    '/api/procedureProfile/trayRequest/' + procedureProfileId,
                    {
                        Emails: emails
                    },
                    successCallback
                );
            },

            exportProcedureProfileItem: function (procedureProfileId, successCallback) {
                opflowXhr.getFile(
                    '/api/procedureProfile/csvItem/' + procedureProfileId,
                    {
                    },
                    successCallback
                );
            },

            exportProcedureProfileTrayInstrument: function (procedureProfileId, locationId, successCallback) {
                opflowXhr.getFile(
                    '/api/procedureProfile/csvTray/' + procedureProfileId,
                    {
                        locationId: locationId
                    },
                    successCallback
                );
            },

            exportUnmappedProcedureProfileTrayInstrument: function (procedureProfileId, locationId, successCallback) {
                opflowXhr.getFile(
                    '/api/procedureProfile/csvUnmapped/' + procedureProfileId,
                    {
                        locationId: locationId
                    },
                    successCallback
                );
            },

            filterCasePreferencesOpp: function (specialtyId, procedureId, cardCategoryId, surgeonId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/filterCasePreferencesOpp',
                    {
                        specialtyId: specialtyId,
                        procedureId: procedureId,
                        cardCategoryId: cardCategoryId,
                        surgeonId: surgeonId
                    },
                    successCallback
                );
            },

            emailCasePreferencesOpp: function (locationFilter, procedureProfileId, proposalId, trayId, email, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/executeCasePreferencesOpp/email',
                    {
                        locationFilter: locationFilter,
                        procedureProfileId: procedureProfileId,
                        proposalId: proposalId,
                        trayId: trayId,
                        email: email
                    },
                    successCallback
                );
            },

            executeCasePreferencesOpp: function (locationFilter, procedureProfileId, proposalId, trayId, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/executeCasePreferencesOpp',
                    {
                        locationFilter: locationFilter, 
                        procedureProfileId: procedureProfileId,
                        proposalId: proposalId,
                        trayId: trayId
                    },
                    successCallback
                );
            },

            exportCasePreferencesOpp: function (locationFilter, procedureProfileId, proposalId, trayId, format, successCallback) {
                opflowXhr.putFileRequest(
                    '/api/procedureProfile/executeCasePreferencesOpp/' + format,
                    {
                        locationFilter: locationFilter,
                        procedureProfileId: procedureProfileId,
                        proposalId: proposalId,
                        trayId: trayId
                    },
                    successCallback
                );
            },

            getProcedureProfileSupplyAlignment: function (procedureProfileId, cardId, trayId, orderBy, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileSupplyAlignment/' + procedureProfileId,
                    {
                        CardID: cardId,
                        TrayID: trayId,
                        OrderBy: orderBy
                    },
                    successCallback
                );
            },

            getProcedureProfileChartExport: function (procedureProfileId, type, successCallback) {
                opflowXhr.putFileRequest(
                    '/api/procedureProfile/procedureProfileChart/' + type + '/' + procedureProfileId,
                    {},
                    successCallback
                );
            },

            getProcedureProfileTrayAlignmentExport: function (procedureProfileId, cardId, trayId, orderBy, type, successCallback) {
                opflowXhr.putFileRequest(
                    '/api/procedureProfile/procedureProfileTrayAlignment/' + type + '/' + procedureProfileId,
                    {
                        CardID: cardId,
                        TrayID: trayId,
                        OrderBy: orderBy
                    },
                    successCallback
                );
            },

            getProcedureProfileSupplyAlignmentExport: function (procedureProfileId, cardId, trayId, orderBy, type, successCallback) {
                opflowXhr.putFileRequest(
                    '/api/procedureProfile/procedureProfileSupplyAlignment/' + type + '/' + procedureProfileId,
                    {
                        CardID: cardId,
                        TrayID: trayId,
                        OrderBy: orderBy
                    },
                    successCallback
                );
            },

            getProcedureProfileCompare: function (procedureProfileId, locationFilter, cards, trays, cardCategories, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileCompare?' + $.param({
                        procedureProfileId: procedureProfileId
                    }),
                    {
                        locationFilter: locationFilter,
                        cards: cards,
                        trays: trays,
                        cardCategories: cardCategories
                    },
                    successCallback
                );
            },

            getProcedureProfileVenn: function (procedureProfileId, locationFilter, cards, trays, successCallback) {
                opflowXhr.post(
                    '/api/procedureProfile/procedureProfileVenn?' + $.param({
                        procedureProfileId: procedureProfileId
                    }),
                    {
                        locationFilter: locationFilter,
                        cards: cards,
                        trays: trays
                    },
                    successCallback
                );
            }
    };
});
