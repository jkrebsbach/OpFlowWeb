define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function surgery() {
        return {
            Patient: null, 
            SurgeryID: null,
            CaseID: null,
            PatientID: null,
            CardID: null,
            VendorID: null,
            FlowID: null,
            RoomID: null,
            RoomSetupID: null,
            PatientPositionID: null,
            BundleID: null,
            LateralityID: null,
            ProcedureID: null,
            SpecialtyID: null,
            StepID: null,
            UserID: null,
            CurrentStep: null,
            SurgeryStatus: null,
            StaffChange: null,
            CaseNumber: null,
            CaseNotes: null,
            PatientPosition: null,
            CardDescription: null,
            FlowDescription: null,
            RoomDescription: null,
            LateralityDescription: null,
            RoomSetupDescription: null,
            SurgeonFirstName: null,
            SurgeonLastName: null,
            ScheduleDate: null,
            ScheduleTime: null,
            ScheduleDateTime: null,
            ActualStartDateTime: null,
            TotalMinutes: null,
            Title: null,
            SharpCount: null,
            NeedleCount: null,
            LapCount: null,
            SpecimenCount: null,
            CountComments: null,
            SurgeryCountType: null
        };
    }

    // Public API
    return {

        map: function (source) {
            this.Patient = source.Patient;
            this.SurgeryID = source.SurgeryID;
            this.CaseID = source.CaseID;
            this.PatientID = source.PatientID;
            this.CardID = source.CardID;
            this.VendorID = source.VendorID;
            this.FlowID = source.FlowID;
            this.RoomID = source.RoomID;
            this.RoomSetupID = source.RoomSetupID;
            this.PatientPositionID = source.PatientPositionID;
            this.BundleID = source.BundleID;
            this.LateralityID = source.LateralityID;
            this.ProcedureID = source.ProcedureID;
            this.SpecialtyID = source.SpecialtyID;
            this.StepID = source.StepID;
            this.UserID = source.UserID;
            this.CurrentStep = source.CurrentStep;
            this.SurgeryStatus = source.SurgeryStatus;
            this.StaffChange = source.StaffChange;
            this.CaseNumber = source.CaseNumber;
            this.CaseNotes = source.CaseNotes;
            this.PatientPosition = source.PatientPosition;
            this.CardDescription = source.CardDescription;
            this.LateralityDescription = source.LateralityDescription;
            this.FlowDescription = source.FlowDescription;
            this.RoomDescription = source.RoomDescription;
            this.RoomSetupDescription = source.RoomSetupDescription;
            this.SurgeonFirstName = source.SurgeonFirstName;
            this.SurgeonLastName = source.SurgeonLastName;
            this.ScheduleDate = source.ScheduleDate;
            this.ScheduleTime = source.ScheduleTime;
            this.ScheduleDateTime = source.ScheduleDateTime;
            this.ActualStartDateTime = source.ActualStartDateTime;
            this.TotalMinutes = source.TotalMinutes;
            this.Title = source.Title;
            this.SharpCount = source.SharpCount;
            this.NeedleCount = source.NeedleCount;
            this.LapCount = source.LapCount;
            this.SpecimenCount = source.SpecimenCount;
            this.CountComments = source.CountComments;
            this.SurgeryCountType = source.SurgeryCountType;
        },

        /**
         * Returns an empty Surgery object.
         * @return Card
         */
        new: function() {
            return surgery();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {

        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {
            opflowXhr.get(
                '/api/Surgery',
                {
                    surgeryId: id
                },
                successCallback
            );
        },

        getUsers: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/users',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        getVendors: function (successCallback) {
            opflowXhr.get(
                '/api/surgery/vendors',
                {
                },
                successCallback
            );
        },

        getScheduleHeader: function (successCallback) {

            opflowXhr.get(
                '/api/Surgery/searchScreen',
                {
                },
                successCallback
            );
        },

        getRoomSummary: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/roomSummary',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Pass a list of other daily surgeries to the success callback
         * @param surgeryDate
         * @param successCallback
         */
        getRoomOverview: function (specialtyId, roomGroupId, roomId, surgeonId, surgeryDate, countStatus, successCallback) {
            opflowXhr.post(
                '/api/surgery/roomOverview',
                {
                    specialtyId: specialtyId,
                    roomGroupId: roomGroupId,
                    roomId: roomId,
                    surgeonId: surgeonId,
                    surgeryDate: surgeryDate,
                    countStatus: countStatus
                },
                successCallback
            );
        },

        /**
         * Pass a list of items for the surgery to the success callback
         * @param id
         * @param successCallback
         */
        getCardItems: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/carditems',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        getCardItemCounts: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/carditemcounts',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        getSurgeryPreferences: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/surgeonPreferences',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        getSurgeonPreferences: function (userId, successCallback) {
            opflowXhr.get(
                '/api/surgery/surgeonPreferences',
                {
                    userId: userId
                },
                successCallback
            );
        },

        saveSurgeonPreference: function (surgeryId, surgeonPreferenceId, successCallback) {
            opflowXhr.put(
                '/api/surgery/surgeonPreference?' + $.param({
                    surgeryId: surgeryId,
                    surgeonPreferenceId: surgeonPreferenceId
                }),
                {
                },
                successCallback
            );
        },

        /**
         * Pass a list of surgery delay reasons to the success callback
         * @param successCallback
         */
        getSurgeryDelayReasons: function (successCallback) {
            opflowXhr.get(
                '/api/surgery/delayReasons',
                {
                },
                successCallback
            );
        },

        searchCases: function (specialtyId, surgeonUserId, roomGroupId, roomId, procedureId, countStatus, showDeleted,
            begDate, endDate, successCallback) {
            opflowXhr.post(
                '/api/surgery/searchCases',
                {
                    specialtyId: specialtyId,
                    surgeonUserId: surgeonUserId,
                    roomGroupId: roomGroupId,
                    roomId: roomId,
                    procedureId: procedureId,
                    countStatus: countStatus,
                    showDeleted: showDeleted,
                    begDate: begDate,
                    endDate: endDate
                },
                successCallback
            );
        },


        roomSchedule: function (roomId, scheduleDate, countStatus, successCallback) {
            opflowXhr.post(
                '/api/surgery/searchCases',
                {
                    roomId: roomId,
                    begDate: scheduleDate,
                    endDate: scheduleDate,
                    countStatus: countStatus,
                    successCallback: successCallback
                },
                successCallback
            );
        },

        getCases: function (scheduleDate, showDeleted, countStatus, successCallback) {
            opflowXhr.post(
                '/api/surgery/searchCases',
                {
                    begDate: scheduleDate,
                    endDate: scheduleDate,
                    showDeleted: showDeleted,
                    countStatus: countStatus,
                    successCallback: successCallback
                },
                successCallback
            );
        },

        getTrayAudits: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/trayAudits',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Passes a list of procedures associated to the specified surgery to the success callback.
         * @param surgeryId
         * @param successCallback
         */
        getProcedures: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/Procedures',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        checkSurgeries: function (caseNbr, successCallback) {
            opflowXhr.get(
                '/api/surgery/caseNbr/' + caseNbr,
                {
                },
                successCallback
            );
        },

        /**
         * Saves the provided surgery object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the surgery having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {
            opflowXhr.delete(
                '/api/surgery/' + id,
                {},
                successCallback
            );
        },

        /**
         * Create new surgery.
         * @param surgeryId
         * @param cardId
         * @param successCallback
         */
        newSurgery: function (vendorlocationId, caseNbr, ptAcctNbr, ptDOB, 
            ptGender, ptFirstName, ptLastName, ptMiddleInitial, ptBMI, specialtyID, surgeonUserID,
            roomID, cardID, lateralityID, caseProfileId, surgeonPreferenceId, trayGroupId,
            secondarySurgeons, scheduleDate, trayProposalId, metricsRequired, successCallback, errorCallback) {

            opflowXhr.withErrorHandler(
                'post',
                '/api/surgery',
                {
                    VendorLocationID: vendorlocationId,
                    CaseNbr: caseNbr,
                    PtAcctNbr: ptAcctNbr,
                    PtDOB: ptDOB,
                    PtGender: ptGender,
                    PtFirstName: ptFirstName,
                    PtLastName: ptLastName,
                    PtMiddleInitial: ptMiddleInitial,
                    PtBMI: ptBMI,
                    SpecialtyID: specialtyID,
                    SurgeonUserID: surgeonUserID,
                    RoomID: roomID,
                    CardID: cardID,
                    LateralityID: lateralityID,
                    CaseProfileID: caseProfileId,
                    SurgeonPreferenceID: surgeonPreferenceId,
                    TrayGroupID: trayGroupId,
                    SecondarySurgeons: secondarySurgeons,
                    ScheduleDate: scheduleDate,
                    TrayProposalID: trayProposalId,
                    MetricsRequired: metricsRequired
                },
                successCallback,
                errorCallback
            );
        },

        toggleTrayOpen: function (surgeryId, trayId, trayOpened, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateTrayOpen?' + $.param(
                    {
                        surgeryId: surgeryId,
                        trayId: trayId,
                        trayOpened: trayOpened
                    }
                ),
                {
                },
                successCallback
            );
        },

        getMetrics: function (surgeryId, successCallback) {
            opflowXhr.get('/api/surgery/metrics',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        getNewSurgerySetup: function(successCallback) {
            opflowXhr.get('/api/surgery/newSurgerySetup',
                {
                },
                successCallback
            );
        },

        getVendorSetup: function (successCallback) {
            opflowXhr.get('/api/surgery/newSurgeryVendor',
                {},
                successCallback
            );
        },

        assignCard: function(surgeryId, cardId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/assignCard?' + $.param(
                    {
                        surgeryId: surgeryId,
                        cardId: cardId
                    }
                ),
                {},
                successCallback
            );
        },

        addSupplementalCard: function (surgeryId, cardId, successCallback) {
            opflowXhr.post(
                '/api/surgery/surgeryCard?' + $.param(
                    {
                        surgeryId: surgeryId,
                        cardId: cardId
                    }
                ),
                {},
                successCallback
            );
        },

        deleteSupplementalCard: function (surgeryId, cardId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/surgeryCard?' + $.param(
                    {
                        surgeryId: surgeryId,
                        cardId: cardId
                    }
                ),
                {},
                successCallback
            );
        },

        assignFlow: function(surgeryId, flowId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/assignFlow?' + $.param(
                    {
                        surgeryId: surgeryId,
                        flowId: flowId
                    }),
                {},
                successCallback
            );
        },

        assignRoomSetup: function(surgeryId, roomSetupId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/assignRoomSetup?' + $.param(
                    {
                        surgeryId: surgeryId,
                        roomSetupId: roomSetupId
                    }),
                {},
                successCallback
            );
        },

        updateEstCompTime: function (surgeryId, estCompTime, successCallback) {
            opflowXhr.post(
                '/api/surgery/estCompTime/' + surgeryId + '?' + $.param({
                    EstCompTime: estCompTime
                }),
                {
                },
                successCallback
            );
        },

        removeSurgeryTray: function (surgeryId, itemId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/customSurgeryItem?' + $.param(
                    {
                        surgeryId: surgeryId,
                        itemId: itemId
                    }),
                {
                },
                successCallback
            );
        },

        addSurgeryItem: function (surgeryId, items, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/addSurgeryItemUse?' + $.param(
                    {
                        surgeryId: surgeryId
                    }),
                {
                    Items: items
                },
                successCallback
            );
        },

        addSurgeryMudBox: function (surgeryId, instrumentId, trayId, successCallback) {
            opflowXhr.post(
                '/api/surgery/addSurgeryMudBox?' + $.param(
                    {
                        surgeryId: surgeryId,
                        instrumentId: instrumentId,
                        trayId: trayId
                    }),
                {
                },
                successCallback
            );
        },

        addTemporaryTray: function (surgeryId, trayName, successCallback) {
            opflowXhr.post(
                '/api/surgery/addTemporaryTray?' + $.param(
                    {
                        surgeryId: surgeryId,
                        trayName: trayName
                    }),
                {
                },
                successCallback
            );
        },

        addProposedTray: function (surgeryId, trayProposalId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/addProposedTray?' + $.param(
                    {
                        surgeryId: surgeryId,
                        trayProposalId: trayProposalId
                    }),
                {
                },
                successCallback
            );
        },

        addProposedTrayGroup: function (surgeryId, trayGroupId, successCallback) {
            opflowXhr.post(
                '/api/surgery/addProposedTrayGroup?' + $.param(
                    {
                        surgeryId: surgeryId,
                        trayGroupId: trayGroupId
                    }),
                {
                },
                successCallback
            );
        },

        addUser: function (surgeryId, userId, successCallback) {
            opflowXhr.post(
                '/api/surgery/user?' + $.param(
                    {
                        surgeryId: surgeryId,
                        userId: userId
                    }),
                {

                },
                successCallback
            );
        },

        removeUser: function (surgeryId, userId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/user?' + $.param(
                    {
                        surgeryId: surgeryId,
                        userId: userId
                    }),
                {

                },
                successCallback
            );
        },

        updateTeamAssignments: function (surgeryList, userEdits, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateTeams',
                {
                    Surgeries: surgeryList,
                    Edits: userEdits
                },
                successCallback
            );
        },

        addSurgeryProcedure: function (surgeryId, procedureId, successCallback) {
            opflowXhr.post(
                '/api/surgery/surgeryProcedure?' + $.param(
                    {
                        surgeryId: surgeryId,
                        procedureId: procedureId
                    }),
                {
                    
                },
                successCallback
            );
        },

        /**
         * Toggle surgeon surgery review status
         * @param surgeryId
         * @param successCallback
         */
        surgeonReviewComplete: function (surgeryId, timestamp, successCallback) {
            opflowXhr.post(
                '/api/surgery/reviewComplete?' + $.param(
                    {
                        surgeryId: surgeryId,
                        reviewComplete: timestamp
                    }),
                {
                },
                successCallback
            );
        },

        /**
         * Toggle performed flag to a specific surgery procedure
         * @param surgeryId
         * @param cptCode
         * @param successCallback
         */
        updateSurgeryProcedure: function (surgeryId, cptCode, isPerformed, successCallback) {
            opflowXhr.put(
                '/api/surgery/surgeryProcedure?' + $.param(
                    {
                        surgeryId: surgeryId,
                        cptCode: cptCode
                    }),
                {
                    IsPerformed: isPerformed
                },
                successCallback
            );
        },

        deleteSurgeryProcedure: function (surgeryId, cptCode, successCallback) {
            opflowXhr.delete(
                '/api/surgery/surgeryProcedure?' + $.param(
                    {
                        surgeryId: surgeryId,
                        cptCode: cptCode
                    }),
                {

                },
                successCallback
            );
        },

        updateItemUsedQuantity: function (surgeryId, updatedItemCounts, updatedInstrumentCounts, updatedProposedCounts, updatedSutures, deletedSutures,
            updatedAnswers, surgeryCpts, countComments, surgeryType, metricAnswers, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateCountsUsages?' + $.param(
                    {
                        surgeryId: surgeryId
                    }),
                {
                    ItemCounts: updatedItemCounts,
                    InstrumentCounts: updatedInstrumentCounts,
                    ProposedCounts: updatedProposedCounts,
                    SutureCounts: updatedSutures,
                    DeletedSutures: deletedSutures,
                    Answers: updatedAnswers,
                    SurgeryCpts: surgeryCpts,
                    CountComments: countComments,
                    SurgeryType: surgeryType,
                    MetricAnswers: metricAnswers
                },
                successCallback
            );
        },

        updateStaffChange: function (surgeryId, staffChange, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateStaffChange?' + $.param(
                    {
                        surgeryId: surgeryId,
                        staffChange: staffChange
                    }),
                {
                },
                successCallback
            );
        },

        updateSurgeryProperties: function (surgeryId, roomId, surgeryDateTime, vendorId, notificationUser, successCallback) {
            opflowXhr.post(
                '/api/surgery/editProperties?' + $.param(
                    {
                        surgeryId: surgeryId
                    }),
                {
                    RoomID: roomId,
                    ScheduleDateTime: surgeryDateTime,
                    VendorID: vendorId,
                    NotificationUser: notificationUser
                },
                successCallback
            );
        },

        updateCaseProfile: function (surgeryId, questions, successCallback) {
            opflowXhr.post(
                '/api/surgery/perioperativeCaseProfile?' + $.param({
                    surgeryId: surgeryId
                }),
                {
                    Questions: questions
                },
                successCallback
            );
        },

        updateTrayFeedback: function (surgeryId, trayId, feedback, successCallback) {
            opflowXhr.post(
                '/api/surgery/trayFeedback?' + $.param(
                    {
                        surgeryId: surgeryId,
                        trayId: trayId
                    }),
                {
                    Feedback: feedback
                },
                successCallback
            );

        }
        
    };
});