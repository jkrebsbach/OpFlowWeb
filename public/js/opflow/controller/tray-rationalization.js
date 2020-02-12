/**
 * /tray-rationalization.html page.
 */
define(['jquery', 
        'handlebars', 
        'downloadjs',
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/controller/tray-rationalization-partial',
        'opflow/controller/tray-rationalization-communication',
        'opflow/controller/tray-planning',
        'opflow/model/tray-rationalization',
        'opflow/model/analytics',
        'text!opflow/view/tray-rationalization/dashboard-header.html',
        'text!opflow/view/tray-rationalization/dashboard-template.html', 
        'text!opflow/view/tray-rationalization/tray-summary.html', 
        'text!opflow/view/tray-rationalization/tray-edit-modal-template.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-header.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-item-list.html',   
        'text!opflow/view/tray-rationalization/tray-configuration-card-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',
        'text!opflow/view/tray-rationalization/tray-comparison-line.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html',
        'text!opflow/view/tray-rationalization/tray-detail-additional.html',
        'text!opflow/view/tray-rationalization/tray-venn-header.html',    
        'text!opflow/view/tray-rationalization/tray-venn-list.html', 
        'text!opflow/view/tray-rationalization/tray-audit-list.html', 
        'text!opflow/view/tray-rationalization/tray-count-list.html',
        'text!opflow/view/tray-rationalization/tray-count-dashboard.html', 
        'text!opflow/view/tray-rationalization/tray-approval-template.html', 
        'text!opflow/view/tray-rationalization/tray-audit-search-modal.html',
        'text!opflow/view/tray-rationalization/tray-audit-case-list.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-header.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-list.html',
        'text!opflow/view/tray-rationalization/analytics-modal-template.html',
        'text!opflow/view/tray-rationalization/comparable-instrument-modal.html',
        'text!opflow/view/tray-implementation/implementation-grid.html',
        'text!opflow/view/tray-implementation/consolidation-plan.html',
        'text!opflow/view/tray-implementation/tray-communication.html',
        'text!opflow/view/tray-implementation/org-chart.html',
        'text!opflow/view/tray-implementation/communication-header.html',
        'text!opflow/view/tray-implementation/communication-summary.html',
        'text!opflow/view/tray-implementation/implementation-modal-template.html',
        'text!opflow/view/tray-rationalization/tray-change-template.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-modal.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-modal-template.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-template.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-communication.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-picker.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-assign-profile.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-profile-answers.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-detail.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-history.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-history-list.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-photo.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-case-profile.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-case-profile-question.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-group.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-group-detail.html',
        'text!opflow/view/tray-rationalization/tray-scheduling-rules.html',
        'text!opflow/view/tray-rationalization/surgeon-preference-template.html',
        'text!opflow/view/tray-rationalization/edit-modal-card-category.html',
        'text!opflow/view/tray-rationalization/edit-modal-tray-group.html',

        'text!opflow/view/analytics/report-output-template.html',
        'text!opflow/view/analytics/horizontal-output-template.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalizationPartial, trayRationalizationCommunication, trayPlanning,
        trayRationalization, analytics, 
        dashboardHeader, dashboardTemplate, traySummaryTemplate, editModalTemplate,
        configurationHeaderTemplate, configurationItemListTemplate, configurationCardListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, comparisonLineTemplate, 
        detailHeadertemplate, detailListTemplate, detailAdditionalTemplate, vennHeaderTemplate, vennListTemplate, 
        auditListTemplate, countListTemplate, countDashboardTemplate, approvalTemplate, auditSearchModal, auditCaseListTemplate,
        auditSummaryHeader, auditSummaryListTemplate, analyticsModalTemplate, comparableInstrumentModal,
        trayImplementationGrid, consolidationPlan, implementationCommunication, implementationOrganization,
        implementationCommunicationHeader, implementationCommunicationSummary, implementationModal,
        trayChangeTemplate,
        traySchedulingModal, traySchedulingModalTemplate, traySchedulingTemplate,
        traySchedulingCommunication, traySchedulingPicker, traySchedulingAssignProfile, traySchedulingProfileAnswers,
        traySchedulingDetail, traySchedulingHistory, traySchedulingHistoryList,
        traySchedulingPhoto, traySchedulingCaseProfile, traySchedulingCaseProfileQuestion,
        traySchedulingGroup, traySchedulingGroupDetail,
        traySchedulingRules, surgeonPreferenceTemplate,
        editModalCardCategory, editModalTrayGroup, 
        reportOutputTemplate, horizontalOutputTemplate) {

        var compiledDashboardHeader = hbr.compile(dashboardHeader);
        var compiledDashboardTemplate = hbr.compile(dashboardTemplate);
        var compiledTraySummaryTemplate = hbr.compile(traySummaryTemplate);
        var compiledModalTemplate = hbr.compile(editModalTemplate);
        var compiledConfigHdr = hbr.compile(configurationHeaderTemplate);
        var compiledConfigItemList = hbr.compile(configurationItemListTemplate);
        var compiledConfigCardList = hbr.compile(configurationCardListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledCompareLine = hbr.compile(comparisonLineTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);
        var compiledDetailAdditional = hbr.compile(detailAdditionalTemplate);
        var compiledVennHdr = hbr.compile(vennHeaderTemplate);
        var compiledVennList = hbr.compile(vennListTemplate);
        var compiledAuditList = hbr.compile(auditListTemplate);
        var compiledCountList = hbr.compile(countListTemplate);
        var compiledCountDashboard = hbr.compile(countDashboardTemplate);
        var compiledApprovalTemplate = hbr.compile(approvalTemplate);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledAuditSummaryHdr = hbr.compile(auditSummaryHeader);
        var compiledAuditSummaryList = hbr.compile(auditSummaryListTemplate);
        var compiledAnalyticsModalTemplate = hbr.compile(analyticsModalTemplate);
        var compiledComparableInstrumentModal = hbr.compile(comparableInstrumentModal);

        var compiledImplementationGrid = hbr.compile(trayImplementationGrid);
        var compiledConsolidationPlan = hbr.compile(consolidationPlan);
        var compiledImplementationCommunication = hbr.compile(implementationCommunication);
        var compiledImplementationOrganization = hbr.compile(implementationOrganization);
        var compiledCommunicationHeader = hbr.compile(implementationCommunicationHeader);
        var compiledCommunicationSummary = hbr.compile(implementationCommunicationSummary);
        var compiledImplementationModal = hbr.compile(implementationModal);

        var compiledTrayChangeTemplate = hbr.compile(trayChangeTemplate);

        var compiledTraySchedulingModal = hbr.compile(traySchedulingModal);
        var compiledTraySchedulingModalTemplate = hbr.compile(traySchedulingModalTemplate);
        var compiledTraySchedulingTemplate = hbr.compile(traySchedulingTemplate);
        var compiledTraySchedulingCommunication = hbr.compile(traySchedulingCommunication);
        var compiledTraySchedulingPicker = hbr.compile(traySchedulingPicker);
        var compiledTraySchedulingAssignProfile = hbr.compile(traySchedulingAssignProfile);
        var compiledTraySchedulingProfileAnswers = hbr.compile(traySchedulingProfileAnswers);
        var compiledTraySchedulingDetail = hbr.compile(traySchedulingDetail);
        var compiledTraySchedulingHistory = hbr.compile(traySchedulingHistory);
        var compiledTraySchedulingHistoryList = hbr.compile(traySchedulingHistoryList);
        var compiledTraySchedulingPhoto = hbr.compile(traySchedulingPhoto);
        var compiledTraySchedulingCaseProfile = hbr.compile(traySchedulingCaseProfile);
        var compiledTraySchedulingCaseProfileQuestion = hbr.compile(traySchedulingCaseProfileQuestion);
        var compiledTraySchedulingGroup = hbr.compile(traySchedulingGroup);
        var compiledTraySchedulingGroupDetail = hbr.compile(traySchedulingGroupDetail);
        var compiledTraySchedulingRules = hbr.compile(traySchedulingRules);
        var compiledSurgeonPreferenceTemplate = hbr.compile(surgeonPreferenceTemplate);

        var compiledEditModalCardCategory = hbr.compile(editModalCardCategory);
        var compiledEditModalTrayGroup = hbr.compile(editModalTrayGroup);
        var compiledReportOutputTemplate = hbr.compile(reportOutputTemplate);
        var compiledHorizontalOutputTemplate = hbr.compile(horizontalOutputTemplate);

        var proposals = null;
        var specialties = null;
        var categories = null;
        var cardCategories = null;
        var trayGroups = null;
        var eponyms = null;
        var types = null;
        var trays = null;
        var vendorTrays = null;
        var collections = null;
        var surgeons = null;
        var questions = null;
        var vendors = null;
        var caseProfiles = null;

        var proposedTray = null;
        var summaryData = null;

        var dashboardSortField = null;
        var dashboardSortDir = null;

        var historySortField = null;
        var historySortDir = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        if (OpFlow.AuthorizedUser.IsAdmin)
            $('.adminonly').show();

        $('#config').on('change', '.configure-tray-filter', toggleTrayFilter);

        $('#dashboard-header').on('change', '#dashboard-phase', filterDashboard);
        $('#dashboard-list').on('click', '.sort-arrow', sortDashboard);
        $('#dashboard-list').on('click', '.show-edit-item', showEditItem);
        $('#dashboard-list').on('click', '.delete-tray-proposal', deleteTrayProposalDashboard);
        $('#dashboard-list').on('click', '.item-save', saveEditItem);
        $('#dashboard-list').on('click', '.item-cancel', discardEditItem);
        $('#dashboard-list').on('click', '#dashboard-export-btn', exportDashboard);

        $('#tray-config-content').on('click', '.new-tray-btn', trayRationalizationPartial.createProposal);
        $('#tray-config-content').on('click', '#tray-scheduling-btn', showSchedulingModal);
        $('#tray-scheduling-modal').on('click', '#filter-schedule-btn', filterSchedulingModal);
        $('#tray-scheduling-modal').on('click', '.schedule-select-tray-btn', scheduleSelectTray);
        $('#tray-scheduling-modal').on('click', '#schedule-cancel-tray-btn', scheduleCancelSelectTray);
        $('#tray-scheduling-modal').on('click', '.assign-schedule-btn', showCaseProfile);
        $('#tray-scheduling-modal').on('change', '#assign-profile-select', showCaseProfileDetail);
        $('#tray-scheduling-modal').on('click', '#assign-profile-btn', assignScheduleCase);
        $('#tray-scheduling-history-modal').on('click', '#search-history-btn', searchScheduleHistory);
        $('#tray-configuration-header').on('change', '.configure-tray-select', setupConfiguration);
        $('#tray-configuration-header').on('click', '#delete-proposal-btn', deleteTrayProposal);
        $('#tray-configuration-header').on('click', '#edit-proposed-tray-btn', editTrayProposal);
        $('#tray-configuration-header').on('click', '.export-configuration-btn', exportTrayConfiguration);
        $('#tray-configuration-header').on('click', '#tray-status-history-btn', showTrayStatusHistory);
        $('#cards').on('click', '.sort-arrow', sortCards);
        $('#cards').on('click', '.refresh-config-btn', sortCards);
        
        $('#tray-configuration-list').on('click', '#manage-tray-btn', trayRationalizationPartial.manageProposals);
        $('#tray-configuration-list').on('click', '#instrument-tray-btn', trayRationalizationPartial.customInstrument);
        $('#tray-configuration-list').on('click', '.save-configuration-btn', saveTrayConfigurationInstruments);
        $('#tray-configuration-list').on('click', '.export-configuration-btn', exportTrayConfiguration);
        $('#tray-configuration-list').on('click', '.save-tray-card-btn', saveTrayCardConfiguration);
        $('#tray-configuration-list').on('click', '.export-configuration-card-btn', exportCardConfiguration);
        $('#tray-configuration-list').on('change', '.config-overlap-pcnt', setupConfiguration);
        $('#tray-configuration-list').on('click', '.configuration-all-chk', toggleConfigurationCard);
        $('#tray-configuration-list').on('click', '.item-delete', trayRationalizationPartial.deleteProposedTrayInstrument);
        $('#tray-configuration-list').on('click', '.comparable-item-add', trayRationalizationPartial.addComparableInstrument);
        
        $('#tray-configuration-list #tray-approval').on('change', '.approval-filter-select', toggleApprovalFilter);

        $('#tray-detail-header').on('change', '#detail-type-rollup', loadDetail);
        $('#tray-detail-header').on('change', '.detail-card', loadDetail);
        $('#tray-detail-header').on('change', '.detail-tray-type', filterDetailTray);
        $('#tray-detail-header').on('click', '.detail-add-tray-btn', addDetailTray);
        $('#tray-detail-header').on('click', '.detail-remove-tray-btn', removeDetailTray);

        $('#venn').on('change', '.venn-tray-type', loadVennTrays);
        $('#venn').on('change', '.venn-tray-log', loadVenn);
        $('#venn').on('click', '.add-venn-tray-btn', addVennTray);
        $('#venn').on('click', '.remove-venn-tray-btn', removeVennTray);

        $('#tray-comparison-header').on('click', '.detail-add-compare-btn', addComparisonLine);
        $('#tray-comparison-header').on('click', '.detail-remove-compare-btn', removeComparisonLine);
        $('#tray-comparison-header').on('click', '#load-comparison-btn', loadComparison);
        $('#tray-comparison-list').on('click', '#export-comparison-csv', exportComparison);
        
        $('#tray-detail-list').on('input propoertychange paste', '.proposed-qty', updateDetailSummary);
        $('#tray-detail-list').on('click', '.export-detail-btn', exportTrayDetail);
        $('#tray-detail-list').on('click', '.update-detail-btn', updateQuantityDetail);
        $('#tray-detail-list').on('click', '#detail-analytics-btn', loadDetailReports);

        $('#audits').on('click', '.add-case-btn', showSearchAuditCase);
        $('#counts').on('click', '.add-case-btn', showSearchCountCase);
        $('#approval').on('click', '.summary-download-btn', downloadSummary);
        $('#approval').on('click', '.analytic-download-btn', showDownloadAnalytics);
        $('#approval').on('click', '.approval-upload-btn', uploadApproval);
        $('#approval').on('click', '.approval-download-btn', downloadApproval);

        $('#tray-audit-modal').on('click', '.audit-case-search-btn', searchAuditCase);
        $('#tray-audit-modal').on('click', '.add-selected-cases-btn', addAuditCases);
        $('#tray-audit-modal').on('change', '.audit-case-surgeon', auditSurgeonChanged);
        $('#tray-audit-list').on('click', '.case-audited-btn', markCaseAudited);
        $('#tray-audit-list').on('click', '.delete-audit-btn', deleteCaseAudit);
        $('#tray-audit-list').on('click', '#tray-audit-update-btn', updateAuditDetails);
        $('#tray-audit-list').on('click', '#tray-audit-export-btn', trayAuditExport);
        
        $('#tray-count-list').on('click', '#tray-count-update-btn', updateCountDetails);
        $('#tray-count-list').on('click', '#tray-count-export-btn', trayCountExport);
        $('#tray-count-list').on('click', '.delete-audit-btn', deleteCaseAudit);
        $('#tray-count-list').on('click', '.case-audited-btn', markCaseAudited);

        $('#venn-canvas').on('click', '.venn-data', editVennData);
        $('#edit-tray-instrument-modal').on('click', '.edit-proposed-item-btn', editProposedItem);
        $('#edit-tray-proposal-modal').on('click', '.edit-proposed-tray-btn', saveEditTrayProposal);
        $('#edit-tray-proposal-modal').on('click', '.edit-add-category-btn', addTrayProposalCategory);
        $('#edit-tray-proposal-modal').on('click', '.edit-add-group-btn', addTrayGroup);
        $('#edit-tray-proposal-modal').on('click', '.edit-remove-category-btn', removeTrayProposalCategory);
        $('#edit-tray-proposal-modal').on('click', '.edit-remove-group-btn', removeTrayProposalGroup);
        $('#analytics-modal').on('click', '.download-analytics-btn', downloadAnalytics);
        
        $('#audit-summary').on('click', '.audit-summary-row', loadAuditSurgery);
        $('#audit-summary').on('click', '#summary-audit-export-btn', summaryAuditExport);
        $('#tray-audit-summary-header').on('change', '.audit-summary-filter', loadAuditSummary);
        $('#tray-audit-summary-header').on('dp.change', '.datepicker', loadAuditSummary);

        $('#tray-change-pnl').on('click', '.tray-log-btn', downloadTrayProposalLog);
        $('#tray-change-pnl').on('click', '.show-edit-item', showHistoryEdit);
        $('#tray-change-pnl').on('click', '.save-edit-item', saveHistoryEdit);

        $('#tray-scheduling-pnl').on('click', '.tray-status-btn', updateTraySchedulingStatus);
        $('#tray-scheduling-pnl').on('click', '.schedule-msg-btn', trayProposalMessaging);
        $('#tray-scheduling-pnl').on('click', '.schedule-detail-btn', trayProposalDetail);
        $('#tray-scheduling-pnl').on('click', '#scheduling-config-btn', toggleConfigTab);
        $('#tray-scheduling-pnl').on('click', '#scheduling-setup-btn', showSchedulingModal);
        $('#tray-scheduling-pnl').on('click', '.ignore-schedule', toggleIgnoreTraySchedule);
        $('#tray-scheduling-pnl').on('click', '.show-tray-photo', showTrayPhoto);
        $('#tray-scheduling-pnl').on('click', '.show-edit-item', editTraySchedule);
        $('#tray-scheduling-pnl').on('click', '.item-save', saveEditTraySchedule);
        $('#tray-scheduling-pnl').on('click', '.sort-arrow', sortSchedule);
        $('#tray-scheduling-pnl').on('click', '.item-save', saveEditTraySchedule);
        $('#tray-group-pnl').on('click', '.add-tray-group-btn', addNewTrayGroupTray);
        $('#tray-group-pnl').on('click', '.toggle-tray-group-btn', toggleTrayGroup);
        $('#tray-group-pnl').on('change', '#tray-group-edit', loadTrayGroup);
        $('#tray-group-pnl').on('click', '.remove-group-tray-btn', removeTrayGroupTray);
        $('#tray-group-pnl').on('click', '.remove-tray-group-btn', removeNewTrayGroup);
        $('#tray-group-pnl').on('click', '#group-save-btn', saveTrayGroupEdit);
        $('#schedule-rule-pnl').on('click', '#scheduling-rules-btn', saveScheduleRuleFilters);
        $('#surgeon-preference-pnl').on('click', '#new-preference-btn', newSurgeonPreference);
        $('#surgeon-preference-pnl').on('click', '.toggle-preference-pnl', toggleEditSurgeonPreference);
        $('#surgeon-preference-pnl').on('click', '.save-preference-edit', saveEditSurgeonPreference);

        $('#implementation-process').on('click', '.attachment-modal-btn', showImplementationModal);
        $('#implementation-process').on('click', '.download-implementation-btn', downloadImplementationSteps);
        $('#implementation-process').on('click', '.download-implementation-file-btn', downloadImplementationAttachment);
        $('#implementation-process').on('click', '.delete-implementation-file-btn', deleteImplementationAttachment);
        $('#communication-role').on('click', '.edit-communication-btn', editImplementationCommunication);
        $('#communication-role').on('click', '.add-user-btn', addImplementationCommunication);
        $('#communication-role').on('click', '.delete-user-btn', deleteImplementationCommunication);
        $('#communication-role').on('click', '.save-communication-btn', saveImplementationCommunication);
        $('#communication-org').on('click', '.attachment-modal-btn', showOrgChartModal);
        $('#communication-org').on('click', '.delete-org-chart-btn', deleteOrgChart);
        $('#communication-history').on('click', '.sort-arrow', sortCommunicationHistory);
        $('#communication-history').on('change', 'select', loadCommunicationSummary);
        $('#communication-history').on('click', '.edit-communication-btn', editImplementationCommunication);
        $('#communication-history').on('click', '.save-communication-btn', saveCommunicationComments);
        $('#communication-history').on('click', '#new-communication-btn', newCommunication);
        $('#implementation-modal-pnl').on('click', '.save-history-btn', saveCommunicationHistory);
        $('#consolidation-plan').on('click', '#consolidation-plan-btn', saveConsolidationPlan);
        $('#tray-count').on('click', '.add-case-btn', showSearchCountCaseDashboard);
        
        $('#comparable-instrument-modal').on('click', '.comparable-instrument-btn', addComparableInstrument);
        $('#tray-communication-modal').on('click', '#tray-communication-btn', sendScheduleMessage);
        $('#tray-photo-modal').on('click', '.rotate-image-btn', rotateTrayPhoto);
        $('#tray-photo-modal').on('click', '.delete-image-btn', deleteTrayPhoto);
        $('#vendor-profile').on('click', '#profile-save-btn', saveCaseProfile);
        $('#vendor-profile').on('click', '#profile-history-btn', showProfileHistory);
        $('#vendor-profile').on('click', '.toggle-profile-btn', toggleCaseProfile);
        $('#vendor-profile').on('change', '#case-profile-select', loadCaseProfile);
        $('#vendor-profile').on('click', '.add-question-btn', addProfileQuestion);
        $('#vendor-profile').on('click', '.add-answer-btn', addProfileAnswer);
        $('#vendor-profile').on('click', '.remove-question-btn', removeProfileQuestion);
        $('#vendor-profile').on('click', '.remove-answer-btn', removeProfileAnswer);

        // Event handler for File Import submit button
        $('#photo-upload-form').submit(function(e) {
            e.preventDefault();

            var trayProposalId = $('#tray-photo-upload-btn').data('tray-id');
            uploadTrayPhoto(trayProposalId);
        });

        // Event handler for Tray photo import submit button
        $('#file-upload-form').submit(function (e) {
            e.preventDefault();

            var target = $(this).data('type-id');
            uploadApprovalExecute(target);
        });

        // Event handler for Implementation attachment upload button
        $('#implementation-upload-form').submit(function (e) {
            e.preventDefault();

            var type = $(this).data('type');
            var target = $(this).data('target');
            uploadImplementationExecute(type, target);
        });

        var step = window.getParameterByName('step');
        if (step == 'schedule') {
            $('a[href="#root-scheduling"]').tab('show');
        } else if (step == 'implementation') {
            $('a[href="#root-process"]').tab('show');
            $('a[href="#implementation-process"]').tab('show');
        }

        refreshPage();
    };

    var captureDetail = function() {
        var detailTrays = new Array();
        $.each($('.tray-detail-row'), function(idx, dom) {
            detailTrays.push({
                Type: $(dom).find('.detail-tray-type').val(),
                ItemID: $(dom).find('.detail-tray').val()
            });
        });

        var result = {
            Trays: detailTrays
        };

        return result;
    };

        var applyDetail = function(detailData) {
            if (detailData.Trays == null)
                return;

            var detailTrays = $('.tray-detail-row');
            $.each(detailData.Trays, function(idx, tray) { 
                if (detailTrays.length <= idx) {
                    addDetailTray();
                    detailTrays = $('.tray-detail-row');
                }
                var $tray = $(detailTrays[idx]);
                $tray.find('.detail-tray-type').val(tray.Type);
                applyTrayDetailFilter($tray);
                $tray.find('.detail-tray').val(tray.ItemID);
            });
        };

    var refreshPage = function (trayProposalId) {
        var vennTray1 = $('.venn-tray-1').val();
        var vennTray2 = $('.venn-tray-2').val();
        var detailData = captureDetail();

        trayRationalization.getTrayRationalization(function (data) {
            $('#please-wait-modal').modal('hide');

            proposals = data.Proposals;
            phases = data.Phases;
            specialties = data.Specialties;
            categories = data.Categories;
            cardCategories = data.CardCategories;
            trayGroups = data.TrayGroups;
            eponyms = data.Eponyms;
            types = data.Types;
            users = data.Users;
            surgeons = data.Surgeons;
            trays = data.Trays;
            collections = data.Collections;
            questions = data.Questions;
            vendors = data.Vendors;
            caseProfiles = data.CaseProfiles;

            vendorTrays = _.reject(data.Proposals, ['VendorID', null]);
            data.VendorTrays = vendorTrays;

            trayRationalizationPartial.init(specialties, trays, surgeons, questions, refreshPage);
            trayPlanning.init(specialties, trays, categories, data.CardCategories, data.Instruments);
            loadConfigHeader();

            $('#dashboard-header').html(compiledDashboardHeader(data)).find('.select2').select2({ width: '400px' });
            $('#dashboard-list').html(compiledDashboardTemplate(data));
            $('#edit-tray-proposal-modal').html(compiledModalTemplate(data));
            $('#tray-comparison-header').html(compiledCompareHdr(data));
            $('#tray-detail-header').html(compiledDetailHdr(data));
            $('#tray-venn-header').html(compiledVennHdr(data));
            $('#tray-audit-modal').html(compiledAuditSearch(data));
            $('#tray-audit-summary-header').html(compiledAuditSummaryHdr(data));
            $('#analytics-modal').html(compiledAnalyticsModalTemplate(data)).find('.select2').select2({ width: '400px'});
            $('#tray-scheduling-pnl').html(compiledTraySchedulingTemplate(data));
            $('#case-profiles-pnl').html(compiledTraySchedulingCaseProfile(data));
            $('#tray-group-pnl').html(compiledTraySchedulingGroup(data));
            $('#schedule-rule-pnl').html(compiledTraySchedulingRules(data));
            $('#surgeon-preference-pnl').html(compiledSurgeonPreferenceTemplate(data)).find('.select2').select2({ width: '400px' });
            $('#tray-count').html(compiledCountDashboard(data));

            $('#implementation-process').html(compiledImplementationGrid(data));
            $('#consolidation-plan').html(compiledConsolidationPlan(data));
            $('#communication-role').html(compiledImplementationCommunication(data));
            $('#communication-org').html(compiledImplementationOrganization(data));
            $('#communication-history').html(compiledCommunicationHeader(data));
            $('#implementation-modal-pnl').html(compiledImplementationModal(data));
            $('#comparable-instrument-modal').html(compiledComparableInstrumentModal(data));

            $('#audit-summary-start-date').val(moment().format('M/D/YYYY'));
            $('#audit-summary-end-date').val(moment().add(3, 'M').format('M/D/YYYY'));

            $('.venn-tray-1').val(vennTray1);
            $('.venn-tray-2').val(vennTray2);

            applyDetail(detailData);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            if (trayProposalId != null) {
                $('.configure-tray-select').val(trayProposalId);
            }

            $.each(data.SurgeonPreferences, function (idx, preference) {
                var $trayGroup = $('select.preference-group[data-preference-id="' + preference.SurgeonPreferenceID + '"]');
                $trayGroup.select2({width: '400px'});
                $trayGroup.val(preference.TrayGroupID);
                $trayGroup.trigger('change');
            });

            $('#tray-detail-header .select2').select2({ width: '400px' })
                .on('change', loadDetail);
            
            $('#tray-venn-header .select2').select2({ width: '400px' })
                .on('change', loadVennDetail);

            $('#tray-audit-modal .select2').select2({ width: '400px' });

            $('#tray-audit-summary-header .select2').select2({ width: '400px' })
                .on('change', loadAuditSummary);

            $('#communication-history .select2').select2({ width: '400px' });

            $('#schedule-rule-pnl .select2').select2({ width: '400px' });
            $('a[href="#imp-0"]').tab('show');

            setupConfiguration();
            setupScheduleRuleFilters(data.Rules);

            loadCaseProfile();
            loadTrayGroup();
            loadOrgPhotos();
            loadVenn();
            loadAuditSummary();
        });
    };

        var deleteTrayProposal = function(e) {
            e.preventDefault();
            var proceed = confirm('Delete this tray proposal?');

            if (!proceed)
                return;
            
            var trayProposalId = $('.configure-tray-select').val();
            trayRationalization.deleteTrayProposal(trayProposalId, function(data) {
                refreshPage(null);
            });
        };
        var deleteTrayProposalDashboard = function (e) {
            e.preventDefault();
            var proceed = confirm('Delete this tray proposal?');

            if (!proceed)
                return;

            var trayProposalId = $(this).closest('tr').data('proposal-id');
            trayRationalization.deleteTrayProposal(trayProposalId, function (data) {
                refreshPage(null);
            });
        };
        var showTrayStatusHistory = function(e) {
            e.preventDefault();

            $('#tray-history-modal').modal('show');
            
            var trayProposalId = $('.configure-tray-select').val();
            trayRationalization.getStatusLog(trayProposalId, function(data) {
                if (data.length == 0) {
                    $('#tray-history-pnl').html('No history available');
                } else {
                    $('#tray-history-pnl').html(compiledHistoryTemplate(data));
                }
            });
        };
        var editTrayProposal = function(e) {
            $('#edit-tray-proposal-modal').modal('show');
        };
        var saveEditTrayProposal = function(e) {
            var trayProposalId = $('.configure-tray-select').val();
            var trayName = $('.edit-tray-name').val();
            var trayStatus = $('.edit-tray-status').val();
            var vendorId = $('.edit-tray-vendor').val();
            var specialtyId = $('.edit-tray-specialty').val();
            var phaseId = $('.edit-tray-phase').val();
            var customized = $('#edit-tray-customized').is(':checked');

            if (specialtyId == '') {
                alert('Specialty is required');
                return;
            }

            var cardCategories = new Array();
            $.each($('#edit-tray-proposal-modal .card-category'), function (idx, dom) {
                var $category = $(dom);
                cardCategories.push($category.val());
            });

            var trayGroupEdits = new Array();
            $.each($('#edit-tray-proposal-modal .tray-group'), function (idx, dom) {
                var $trayGroup = $(dom);
                trayGroupEdits.push($trayGroup.val());
            });

            trayRationalization.updateTrayProposal(trayProposalId, trayName, trayStatus, vendorId,
                specialtyId, phaseId, customized, cardCategories, trayGroupEdits, function (data) {
                $('#edit-tray-proposal-modal').modal('hide');
                refreshPage(trayProposalId);
            });
        };
        var addTrayProposalCategory = function (e) {
            e.preventDefault();

            var context = { CardCategories: cardCategories };
            $('#edit-card-category-list').append(compiledEditModalCardCategory(context));
        };
        var addTrayGroup = function (e) {
            e.preventDefault();

            var context = {
                TrayGroupXrefs: [{}],
                TrayGroups: trayGroups
            };
            $('#edit-tray-group-list').append(compiledEditModalTrayGroup(context));
            $('#edit-tray-group-list .select2').select2({
                    tags: true
            });
        };
        var removeTrayProposalCategory = function (e) {
            e.preventDefault();

            $(this).closest('.card-category-row').remove();
        };
        var removeTrayProposalGroup = function (e) {
            e.preventDefault();

            $(this).closest('.card-group-row').remove();
        };
        var loadAuditSurgery = function(e) {
            var surgeryId = $(this).data('surgery-id');
            window.location.href = '/dashboard.html?surgeryId=' + surgeryId;
        };

        var toggleTrayFilter = function() {
            loadConfigHeader();
            setupConfiguration();
        };

        var filterDashboard = function (e) {
            var phaseFilters = $('#dashboard-phase').val();
            var context = { Proposals: proposals };
            if (phaseFilters != null && phaseFilters.length > 0) {
                context.Proposals = new Array();

                $.each(phaseFilters, function (idx, phase) {
                    var phaseId = null;
                    if (phase != '')
                        phaseId = parseInt(phase);
                    context.Proposals.push.apply(context.Proposals, _.filter(proposals, { TrayProposalPhaseID: phaseId }));
                });
            }

            if (dashboardSortField != null) {
                context.Proposals = _.orderBy(context.Proposals, [dashboardSortField], [dashboardSortDir]);
            }

            $('#dashboard-list').html(compiledDashboardTemplate(context));
        };

        var sortDashboard = function (e) {
            e.preventDefault();

            var $target = $(this);
            dashboardSortField = $target.data('sort-by');
            dashboardSortDir = $target.data('sort-dir');

            filterDashboard();
        };

        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);

            var $readRow = $this.closest('tr');
            var proposalId = $readRow.data('proposal-id');
            var $editRow = $('#dashboard').find('.edit-row[data-proposal-id=' + proposalId + ']');

            $readRow.hide();
            $editRow.show();
        };

        var discardEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);

            var $editRow = $this.closest('tr');
            var proposalId = $editRow.data('proposal-id');
            var $readRow = $('#dashboard').find('.read-row[data-proposal-id=' + proposalId + ']');

            $editRow.hide();
            $readRow.show();
        };

        var exportDashboard = function (e) {
            e.preventDefault();
            
            trayRationalization.getDashboardExport(function (data) {
                    var filename = 'TrayRationalization.csv';
                    var contentType = 'data: application/csv';
                    download(data, filename, contentType);
                });
        };

        var saveEditItem = function (e) {
            e.preventDefault();

            var $editRow = $(this).closest('tr');
            var trayProposalId = $editRow.data('proposal-id');

            var deploymentStatus = $editRow.find('.deployment-status').val();
            var instances = $editRow.find('.tray-instances').val();
            var countComplete = $editRow.find('.count-complete-date').val();
            var auditComplete = $editRow.find('.audit-complete-date').val();
            var trayChanges = $editRow.find('.tray-changes-date').val();
            var comments = $editRow.find('.comments').val();

            $('#please-wait-modal').modal('show');
            trayRationalization.updateProposedTrayDashboard(trayProposalId, deploymentStatus,
                instances, countComplete, auditComplete, trayChanges, comments, function (data) {
                refreshPage(trayProposalId);
            });
        };

        var loadConfigHeader = function() {
            var filter = $('.configure-tray-filter').val();
            if (filter == '')
                filter = null;
            else
                filter = parseInt(filter);

            var context = {
                Proposals: _.filter(proposals, { VendorID: filter })
            };
            $('#tray-configuration-header').html(compiledConfigHdr(context));
        };

        var setupConfiguration = function() {
            var $proposed = $('.configure-tray-select');
            var proposedTrayId = $proposed.val();

            if (proposedTrayId == null)
                return;

            $('.config-tray-name').text($proposed.find('option:selected').text());
            var overlapPcnt =  $('.config-overlap-pcnt').val();
            var configurationTab = $('#tray-configuration-list .nav-tabs li.active a').attr('href');

            $('#tray-configuration-list #items').text('Loading ...');

            trayRationalization.getManageProposedTray(proposedTrayId, overlapPcnt, function(data) {
                summaryData = data;
                proposedTray = data.ProposedTray;
                
                var activeInstruments = _.filter(data.Instruments, instrument => instrument.HistoryType == null);
                data.Quantity = _.sumBy(activeInstruments, 'Quantity');
                data.SourceQty = _.sumBy(activeInstruments, 'SourceQty');

                data.Categories = _.filter(categories, category => category.SpecialtyID == data.ProposedTray.SpecialtyID);
                data.Eponyms = eponyms;
                data.Types = types;

                $('#proposed-tray-summary').html(compiledTraySummaryTemplate(data));

                $('#tray-change-pnl').html(compiledTrayChangeTemplate(data.History));
                
                $('.edit-tray-status').val(data.ProposedTray.Status);
                $('.edit-tray-name').val(data.ProposedTray.TrayName);
                $('.edit-tray-vendor').val(data.ProposedTray.VendorID);
                $('.edit-tray-specialty').val(data.ProposedTray.SpecialtyID);
                $('.edit-tray-phase').val(data.ProposedTray.TrayProposalPhaseID);
                $('.edit-tray-name').val(data.ProposedTray.TrayName);
                $('#edit-tray-customized').prop('checked', data.ProposedTray.CustomizedTray);

                $('#tray-configuration-list #items').html(compiledConfigItemList(data));
                $('#tray-card-list').html('Click Refresh...');
                $('#tray-configuration-list #tray-audit-list').html(compiledAuditList(data));
                $('#tray-configuration-list #tray-count-list').html(compiledCountList(data));

                $('#edit-card-category-list').html('');
                $.each(data.CardCategories, function (idx, category) {
                    var context = {
                        CardCategories: cardCategories,
                        CardCategory: category
                    };
                    $('#edit-card-category-list').append(compiledEditModalCardCategory(context));
                });

                var trayGroupContext = {
                    TrayGroupXrefs: data.TrayGroups,
                    TrayGroups: trayGroups
                };
                $('#edit-tray-group-list').html(compiledEditModalTrayGroup(trayGroupContext));

                toggleApprovalFilter();
                loadDetail();
                loadCommunicationSummary();

                if (data.ReadOnly) {
                    $('#tray-configuration-list').find('input, select, textarea').attr('disabled', 'disabled');
                    $('.tray-edit-btn').hide();
                } else {
                    $('.tray-edit-btn').show();
                }

                $.each($('select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

                $('#edit-tray-group-list .select2').select2({
                    width: '400px',
                    tags: true
                });

                $('#consolidation-plan .select2').select2({ width: '400px' });

                $('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });
                $('.timepicker').datetimepicker({
                    format: 'HH:mm'
                });

                if (overlapPcnt != null) {
                    $('.config-overlap-pcnt').val(overlapPcnt);
                }
                
                if (configurationTab != null) {
                    $('#tray-configuration-list a[href="' + configurationTab + '"]').tab('show');
                }
            });
        };

        var toggleConfigTab = function (e) {
            e.preventDefault();

            $('a[href="#tray-config"]').tab('show');
        };

        var toggleIgnoreTraySchedule = function (e) {
            var status = $(this).is(':checked');
            var trayProposalId = $(this).closest('tr').data('tray-id');

            trayRationalization.updateTrayProposalRep(trayProposalId, status, function (data) {
                // update all other cases for this tray to ignore
                var $trays = $('.tray-schedule[data-tray-id="' + trayProposalId + '"] .ignore-schedule');
                $trays.prop('checked', status);
            });
        };
        var showTrayPhoto = function (e) {
            var trayProposalId = $(this).closest('tr').data('tray-id');

            $('#please-wait-modal').modal('show');
            loadTrayPhoto(trayProposalId);
        };
        var loadTrayPhoto = function (trayProposalId) {
            trayRationalization.getTrayPhoto(trayProposalId, function (data) {
                var context = {
                    TrayImageID: data
                };
                $('#tray-photo-body').html(compiledTraySchedulingPhoto(context));
                $('#tray-photo-upload-btn').data('tray-id', trayProposalId);

                var trayImages = $('.tray-image');

                $('#please-wait-modal').modal('hide');
                $('#tray-photo-modal').modal('show');

                $.each(trayImages, function (index, trayImage) {
                    var trayProposalId = $(trayImage).data('id');
                    trayRationalization.getTrayPhotoBytes(trayProposalId, function (data) {
                        $(trayImage).attr('src', data.DocumentBytes);
                    });
                });
            });

        };
        var loadOrgPhotos = function (e) {
            var $orgImages = $('.org-image');

            $.each($orgImages, function (index, orgImage) {
                var type = $(orgImage).data('type');
                var id = $(orgImage).data('id');

                trayRationalization.getOrgChartBytes(type, id, function (data) {
                    $(orgImage).attr('src', data.DocumentBytes);
                });
            });
        };
        var editTraySchedule = function (e) {
            var $schedule = $(this).closest('tr');
            $schedule.find('.schedule-view').hide();
            $schedule.find('.schedule-edit').show();
        };
        var saveEditTraySchedule = function (e) {
            var $schedule = $(this).closest('tr');

            var scheduleId = $schedule.data('schedule-id');
            var supplies = $schedule.find('.schedule-supplies').val();

            trayRationalization.updateTraySchedule(scheduleId, supplies, function (data) {
                loadSchedulingPanel(e);
            });
        };
        var addNewTrayGroupTray = function (e) {
            e.preventDefault();
            $('#group-template .new-tray-pnl').clone().appendTo('#schedule-group-tbl');

            $('#schedule-group-tbl select').select2({ width: '400px' });
        };
        var toggleTrayGroup = function (e) {
            e.preventDefault();

            var mode = $(this).data('mode');
            if (mode == 'new') {
                $('#new-group-name').val('');

                $('.new-tray-group').show();
                $('.old-tray-group').hide();

                $('#schedule-group-tbl').html('');

                $('#group-save-btn').data('group', '');
            } else {
                $('.new-tray-group').hide();
                $('.old-tray-group').show();

                loadTrayGroup(e);
            }
        };
        var loadTrayGroup = function (e) {
            var trayGroupId = $('#tray-group-edit').val();
            if (trayGroupId != '')
                trayGroupId = parseInt(trayGroupId);

            $('#group-save-btn').data('group', trayGroupId);
            var trayGroup = _.find(trayGroups, { TrayGroupID: trayGroupId });

            var context = {
                GroupTrays: new Array(),
                Trays: trays
            };

            if (trayGroup != null)
                context.GroupTrays = trayGroup.Trays;

            $('#schedule-group-tbl').html(compiledTraySchedulingGroupDetail(context));

            $.each($('#schedule-group-tbl select.initializable'), function (idx, select) {
                var $select = $(select);
                $select.val($select.data('original-value'));
            });

            $('#schedule-group-tbl select.select2').select2({ width: '400px' });
        };
        var removeNewTrayGroup = function (e) {
            e.preventDefault();

            var $tray = $(this).closest('tr');
            var $next = $tray.next();

            while ($next.data('type') == 'T') {
                $tray.remove();
                $tray = $next;
                $next = $next.next();
            }

            $tray.remove();
        };
        var removeTrayGroupTray = function (e) {
            e.preventDefault();
            $(this).closest('tr').remove();
        };
        var saveTrayGroupEdit = function (e) {
            var trayGroupId = $('#group-save-btn').data('group');
            var trayGroup = $('#new-group-name').val();

            if (trayGroupId == '' && trayGroup == '') {
                alert('Provide name for new group');
                return;
            }

            var groupTrays = new Array();

            $.each($('#schedule-group-tbl tr'), function (idx, dom) {
                var $row = $(dom);
                var trayId = $row.find('.tray-group-tray').val();
                if (trayId == '')
                    return;

                groupTrays.push({
                    TrayItemID: trayId
                });
            });

            trayRationalization.updateTrayGroup(trayGroupId, trayGroup, groupTrays, function (data) {
                trayGroups = data.TrayGroups;

                var context = {
                    Trays: trays,
                    TrayGroups: trayGroups
                };
                $('#tray-group-pnl').html(compiledTraySchedulingGroup(context));
                $('#tray-group-edit').val(data.TrayGroupID);
                $('#group-save-btn').data('gorup', data.TrayGroupID);

                loadTrayGroup();
                $.each($('#tray-group-pnl select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

                alert('Save complete');
            });
        };
        var setupScheduleRuleFilters = function (ruleData) {
            if (ruleData != null) {
                var surgeonArray = [];
                var categoryArray = [];

                if (ruleData.Surgeon != null)
                    surgeonArray = JSON.parse(ruleData.Surgeon);
                if (ruleData.Category != null)
                    categoryArray = JSON.parse(ruleData.Category);

                $('#rule-surgeon').val(surgeonArray);
                $('#rule-procedure').val(categoryArray);


                $('#rule-surgeon').trigger('change');
                $('#rule-procedure').trigger('change');

                $('#rule-start-date').val(ruleData.StartDate);
                $('#rule-end-date').val(ruleData.EndDate);
            }
        };
        var saveScheduleRuleFilters = function (e) {
            e.preventDefault();

            var surgeon = $('#rule-surgeon').val();
            var category = $('#rule-procedure').val();
            var startDate = $('#rule-start-date').val();
            var endDate = $('#rule-end-date').val();

            trayRationalization.updateScheduleRules(surgeon, category, startDate, endDate, function (data) {
                loadSchedulingPanel(e);
                alert('Rules updated');
            });
        };
        var newSurgeonPreference = function (e) {
            e.preventDefault();

            $('#new-surgeon-preference').show();
        };
        var toggleEditSurgeonPreference = function (e) {
            e.preventDefault();

            var $pnl = $('#surgeon-preference-pnl');
            var preferenceId = $(this).closest('tr').data('preference-id');
            var mode = $(this).data('mode');

            $(this).closest('tr').hide();

            if (preferenceId != null) {
                var $show = $pnl.find('.surgeon-preference[data-preference-id="' +
                    preferenceId + '"][data-mode="' + mode + '"]');
                $show.show();
            }

        };
        var saveEditSurgeonPreference = function (e) {
            e.preventDefault();

            var $edit = $(this).closest('tr');
            var preferenceId = $edit.data('preference-id');
            var preferenceName = $edit.find('.preference-name').val();
            var surgeonId = $edit.find('.preference-surgeon').val();
            var caseProfileId = $edit.find('.preference-profile').val();
            var trayGroupId = $edit.find('.preference-group').val();
            var comments = $edit.find('.preference-comments').val();

            if (preferenceName == '') {
                alert('Please provide surgeon preference name');
                return;
            }
            if (surgeonId == '') {
                alert('Please provide surgeon name');
                return;
            }

            trayRationalization.updateSurgeonPreference(preferenceId,
                preferenceName, surgeonId, caseProfileId, trayGroupId, comments, function (data) {
                    context = {
                        SurgeonPreferences: data.SurgeonPreferences,
                        Surgeons: surgeons,
                        CaseProfiles: caseProfiles,
                        TrayGroups: trayGroups
                    };

                    $('#surgeon-preference-pnl').html(compiledSurgeonPreferenceTemplate(context)).find('.select2').select2({ width: '400px' });
                    
                    $.each($('#surgeon-preference-pnl select.initializable'), function (index, select) {
                        var $select = $(select);
                        $select.val($select.data('original-value'));
                    });
                    
                    $.each(data.SurgeonPreferences, function (idx, preference) {
                        var $trayGroup = $('select.preference-group[data-preference-id="' + preference.SurgeonPreferenceID + '"]');
                        $trayGroup.select2({ width: '400px' });
                        $trayGroup.val(preference.TrayGroupID);
                        $trayGroup.trigger('change'); 
                    });
            });
        };
        var showSchedulingModal = function (e) {
            e.preventDefault();

            $('#tray-scheduling-modal').modal('show');

            var startDate = moment().format('M/D/YYYY');
            var endDate = moment().add(3, 'M').format('M/D/YYYY');

            var context = { StartDate: startDate, EndDate: endDate, Surgeons: surgeons, Proposals: proposals };
            var $dates = $('#scheduling-modal-pnl').html(compiledTraySchedulingModal(context)).find('.datepicker');
            $dates.datetimepicker({
                format: 'MM/DD/YYYY'
            });
        };
        var addImplementationCommunication = function (e) {
            e.preventDefault();

            var $target = $(this).closest('.role-edit');
            $('#tray-communication-select div').clone().appendTo($target);
        };
        var deleteImplementationCommunication = function (e) {
            e.preventDefault();

            $(this).closest('div').remove();
        };
        var saveImplementationCommunication = function (e) {
            e.preventDefault();

            var approvers = new Array();
            var communicationUsers = new Array();

            var $tray = $(this).closest('tr');
            var proposalId = $(this).data('tray');
            var ownerId = $tray.find('.proposal-owner').val();

            $.each($tray.find('div.approvers'), function (idx, dom) {
                var approverId = $(dom).find('select').val();
                if (approverId != '') {
                    approvers.push(approverId);
                }
            });
            $.each($tray.find('div.users'), function (idx, dom) {
                var userId = $(dom).find('select').val();
                if (userId != '') {
                    communicationUsers.push(userId);
                }
            });

            trayRationalization.updateCommunicationRoles(proposalId, ownerId, approvers, communicationUsers, function (data) {
                $('#communication-role').html(compiledImplementationCommunication(data));

                $.each($('#communication-role select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });
            });
        };
        var editImplementationCommunication = function (e) {
            e.preventDefault();

            var $tray = $(this).closest('tr');
            $tray.find('.role-view').hide();
            $tray.find('.role-edit').show();
        };
        var showImplementationModal = function (e) {
            var target = $(this).data('target');
            $('#implementation-upload-form').data('target', target);
            $('#implementation-upload-form').data('type', 'I');

            $('#implementation-upload-modal').modal('show');
        };
        var showOrgChartModal = function (e) {
            var type = $(this).data('type');
            var target = $(this).data('target');
            $('#implementation-upload-form').data('target', target);
            $('#implementation-upload-form').data('type', type);

            $('#implementation-upload-modal').modal('show');
        };
        var deleteOrgChart = function (e) {
            var proceed = confirm('Delete this file?');

            if (!proceed)
                return;

            var type = $(this).data('type');
            var target = $(this).data('id');
            
            trayRationalization.deleteOrgChart(type, target, function (data) {
                $('#communication-org').html(compiledImplementationOrganization(data));

                loadOrgPhotos();
            });
        };
        var downloadImplementationSteps = function (e) {
            var target = $(this).data('target');

            trayRationalization.getImplementationSteps(target, function (data) {
                var filename = 'Implementation Steps.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };
        var downloadImplementationAttachment = function (e) {
            var attachmentId = $(this).data('file');
            var filename = $(this).data('filename');

            trayRationalization.getImplementationAttachment(attachmentId, function (data) {
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };
        var deleteImplementationAttachment = function (e) {
            var attachmentId = $(this).data('file');

            var proceed = confirm('Delete this attachment?');
            if (!proceed) {
                return;
            }

            trayRationalization.deleteImplementationAttachment(attachmentId, function (data) {
                var context = { Implementation: data };
                $('#implementation-process').html(compiledImplementationGrid(context));

                $('a[href="#imp-0"]').tab('show');
            });
        };

        var saveCaseProfile = function (e) {
            e.preventDefault();

            var caseProfileId = $('#profile-save-btn').data('profile');
            var profileName = $('#new-profile-name').val();
            var profileType = $('#case-profile-type').val();

            if ((caseProfileId == null || caseProfileId == -1) && profileName == '') {
                alert('Please provide name for new case profile');
                return;
            }

            var questions = new Array();
            var question;
            $.each($('#profile-question-tbl tr'), function (idx, dom) {
                var $tr = $(dom);
                if ($tr.data('type') == 'Q') {
                    question = {
                        QuestionID: $tr.data('question-id'),
                        Question: $tr.find('.question').val(),
                        Answers: new Array()
                    };

                    questions.push(question);
                } else {
                    answer = {
                        AnswerID: $tr.data('answer-id'),
                        Answer: $tr.find('.answer').val()
                    };

                    question.Answers.push(answer);
                }
            });

            if (caseProfileId > 0) {
                trayRationalization.updateCaseProfile(caseProfileId, profileName, profileType, questions, function (data) {
                    loadCaseProfile(e);
                });
            } else {
                trayRationalization.insertCaseProfile(profileName, profileType, questions, function (data) {
                    var profileId = data;

                    $('.new-profile').hide();
                    $('.old-profile').show();

                    $('#case-profile-select').append(new Option(profileName, profileId));
                    $('#case-profile-select').val(profileId.toString());

                    $('#profile-save-btn').data('profile', profileId);

                    loadCaseProfile(e);
                });
            }
        };
        var showProfileHistory = function (e) {
            e.preventDefault();

            var caseProfileId = $('#case-profile-select').val();
            $('#tray-scheduling-history-modal').modal('show');
            var context = {
                Vendors: vendors,
                Surgeons: surgeons,
                Proposals: proposals,
                CardCategories: cardCategories,
                Questions: questions,
                CaseProfileID: caseProfileId
            };
            $('#scheduling-history-pnl').html(compiledTraySchedulingHistory(context));
        };
        var loadCaseProfile = function (e) {
            var profileId = $('#case-profile-select').val();
            $('#profile-save-btn').data('profile', profileId);
            
            trayRationalization.getCaseProfile(profileId, function (data) {
                if (data.CaseProfileType != null)
                    $('#case-profile-type').val(data.CaseProfileType);

                $('#case-profile-questions').html(compiledTraySchedulingCaseProfileQuestion(data));

                $('#profile-save-btn').data('profile', profileId);
            });
        };
        var toggleCaseProfile = function (e) {
            e.preventDefault();

            var mode = $(this).data('mode');
            if (mode == 'new') {
                $('#new-profile-name').val('');

                $('.new-profile').show();
                $('.old-profile').hide();

                $('#case-profile-questions').html(compiledTraySchedulingCaseProfileQuestion({}));

                $('#profile-save-btn').data('profile', -1);
            } else {
                $('.new-profile').hide();
                $('.old-profile').show();

                loadCaseProfile(e);
            }
        };
        var addProfileQuestion = function (e) {
            e.preventDefault();
            $('#question-template .new-question-pnl').clone().appendTo('#profile-question-tbl');
        };
        var removeProfileQuestion = function (e) {
            e.preventDefault();

            var $question = $(this).closest('tr');
            var $next = $question.next();

            while ($next.data('type') == 'A') {
                $question.remove();
                $question = $next;
                $next = $next.next();
            }

            $question.remove();
        };
        var addProfileAnswer = function (e) {
            e.preventDefault();

            var $question = $(this).closest('tr');
            $('#question-template .new-answer-pnl').clone().insertAfter($question);
        };
        var removeProfileAnswer = function (e) {
            e.preventDefault();

            $(this).closest('tr').remove();
        };
        var searchScheduleHistory = function (e) {
            e.preventDefault();

            var vendorId = $('#history-vendor').val();
            var surgeonId = $('#history-surgeon').val();
            var trayProposalId = $('#history-tray').val();
            var categoryId = $('#history-category').val();
            var questionId = $('#history-question').val();
            var caseProfileId = $('#search-history-btn').data('case-profile');

            $('#history-results-pnl').html('Searching...');
            trayRationalization.getSchedulingHistory(caseProfileId, vendorId, surgeonId, trayProposalId, categoryId, questionId, function (data) {
                $('#history-results-pnl').html(compiledTraySchedulingHistoryList(data));
            });
        };

        var filterSchedulingModal = function (e) {
            e.preventDefault();

            var surgeonId = $('#scheduling-surgeon').val();
            var trayProposalId = $('#scheduling-tray').val();
            var startDate = $('#scheduling-start-date').val();
            var endDate = $('#scheduling-end-date').val();

            $('#case-schedule-pnl').html('Searching...');
            trayRationalization.getCaseSchedule(surgeonId, trayProposalId, startDate, endDate, function (data) {
                if (data.length == 0)
                    $('#case-schedule-pnl').html('No cases found');
                else
                    $('#case-schedule-pnl').html(compiledTraySchedulingModalTemplate({ Cases: data }));
            });
        };

        var scheduleSelectTray = function (e) {
            $('#schedule-table').hide();
            $('#schedule-trays').show();

            var surgeryId = $(this).data('surgery-id');

            $('#schedule-trays').html('Loading data...');
            trayRationalization.getSurgeryTraySchedule(surgeryId, function (data) {
                $('#schedule-trays').html(compiledTraySchedulingPicker(data));
                $('.assign-schedule-btn').data('surgery-id', surgeryId);
            });
        };

        var scheduleCancelSelectTray = function (e) {
            $('#schedule-trays').hide();
            $('#schedule-table').show();
        };

        var scheduleTrays = null;
        var showCaseProfile = function (e) {
            e.preventDefault();

            var surgeryId = $(this).data('surgery-id');
            scheduleTrays = new Array();
            $.each($('.schedule-tray:checked'), function (idx, dom) {
                scheduleTrays.push({
                    TrayProposalID: $(dom).data('tray-id'),
                    TrayGroupID: $(dom).data('group-id')
                });
            });

            if (scheduleTrays.length == 0) {
                alert('No trays selected');
                return;
            }

            $('#schedule-trays').html('Loading data...');
            trayRationalization.getCaseProfiles(function (data) {
                caseProfiles = data;

                var context = {
                    Schedule: {
                        SurgeryID: surgeryId
                    },
                    CaseProfiles: data
                };

                $('#schedule-trays').html(compiledTraySchedulingAssignProfile(context));
            });
        };

        var showCaseProfileDetail = function (e) {
            e.preventDefault();

            var caseProfileId = $('#assign-profile-select').val();

            var profile = _.find(caseProfiles, { CaseProfileID: parseInt(caseProfileId) });

            $('#case-profile-pnl').html(compiledTraySchedulingProfileAnswers(profile));
            $('#case-profile-pnl .select2').select2({ width: '400px' });
        };

        var assignScheduleCase = function (e) {
            e.preventDefault();

            var valid = true;
            var caseProfiles = new Array();
            $.each($('.case-profile-answer'), function (idx, dom) {
                var $profile = $(dom);
                var profileType = $profile.data('type');

                var questions = new Array();

                $.each($profile.find('.assign-question'), function (idx2, dom2) {
                    var $question = $(dom2);
                    var question = {
                        QuestionID: $question.data('question'),
                        AnswerID: $question.find('.question-answer').val()
                    };

                    questions.push(question);
                });

                caseProfiles.push({
                    CaseProfileID: $profile.data('profile'),
                    Questions: questions
                });
            });

            if (caseProfiles.length == 0) {
                alert('Please select case profile');
                return false;
            }

            if (!valid) {
                alert('Please provide answers for all scheduling questions');
                return false;
            }

            var surgeryId = $(this).data('surgery-id');

            $('#tray-scheduling-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.updateScheduleCase(surgeryId, scheduleTrays, caseProfiles, function (data) {
                loadSchedulingPanel();
            });
        };

        var updateTraySchedulingStatus = function (e) {
            e.preventDefault();

            var trayProposalId = $(this).closest('tr').data('tray-id');
            var status = $(this).data('status');

            $('#please-wait-modal').modal('show');
            trayRationalization.updateCommunicationStatus(trayProposalId, status, function (data) {
                loadSchedulingPanel();
            });
        };

        var scheduleSortField = null;
        var scheduleSortDir = null;

        var loadSchedulingPanel = function (e) {
            $('#please-wait-modal').modal('show');

            trayRationalization.getScheduling(function (data) {
                $('#please-wait-modal').modal('hide');

                var context = {
                    Schedules: data
                };

                if (scheduleSortField != null) {
                    context.Schedules = _.orderBy(context.Schedules, [scheduleSortField], [scheduleSortDir]);
                }

                $('#tray-scheduling-pnl').html(compiledTraySchedulingTemplate(context));
            });
        };

        var sortSchedule = function (e) {
            var $target = $(this);
            scheduleSortField = $target.data('sort-by');
            scheduleSortDir = $target.data('sort-dir');

            loadSchedulingPanel();
        };

        var trayProposalDetail = function (e) {
            e.preventDefault();

            var trayProposalId = $(this).data('tray-id');

            $('#tray-detail-csv-btn').data('tray-id', trayProposalId);

            $('#tray-detail-pnl').html('');
            $('#tray-detail-modal').modal('show');
            trayRationalization.getManageProposedTray(trayProposalId, null, function (data) {
                $('#tray-detail-pnl').html(compiledTraySchedulingDetail(data));
            });
        };

        var trayProposalDetailExport = function (e) {
            e.preventDefault();

            var trayProposalId = $(this).data('tray-id');

            trayRationalization.getSchedulingExport(trayProposalId, function (data) {
                var filename = 'Tray Proposal.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var trayProposalMessaging = function (e) {
            e.preventDefault();

            var trayProposalId = $(this).data('tray-id');
            
            $('#tray-communication-modal').modal('show');
            $('#tray-communication-modal .chat-scroller').html('');
            var $panel = $('#tray-communication-modal .container');
            $panel.html('Loading team...');            
            trayRationalization.getCommunicationTeam(trayProposalId, function (data) {
                if (data.Team.length == 0) {
                    $panel.html('No team members assigned');
                } else {
                    $panel.html(compiledTraySchedulingCommunication(data));
                }

                trayRationalizationCommunication.init(trayProposalId);
            });
        };

        var sendScheduleMessage = function (e) {
            e.preventDefault();

            var trayProposalId = $(this).data('tray-id');
            var notificationUsers = new Array();

            var $table = $('#scheduling-communication-table');
            $.each($table.find('.user-notification:checked'), function (dom, idx) {
                notificationUsers.push($(dom).data('user-id'));
            });

            if (notificationUsers.length == 0) {
                alert('No users selected for notification');
                return;
            }

            trayRationalization.sendTrayNotification(trayProposalId, notificationUsers, function (data) {
                $('#tray-communication-modal').modal('hide');

                alert('Notification sent');
            });
        };

        var addComparableInstrument = function (e) {
            e.preventDefault();

            var $target = $(this);

            var comparableInstrumentId = $('.comparable-instrument').val();
            if (comparableInstrumentId == '') {
                alert('Please select instrument');
                return;
            }

            var trayProposalId = $('.configure-tray-select').val();
            var sourceInstrumentId = $target.data('instrument-id');
            
            trayRationalization.addComparableInstrument(trayProposalId, sourceInstrumentId, comparableInstrumentId, function (data) {
                $('#comparable-instrument-modal').modal('hide');

                refreshPage();
            });
        };

        var toggleConfigurationCard = function(e) {
            var isChecked = $(this).is(':checked');
            $('.configuration-card-chk').prop('checked', isChecked);
        };

        var toggleApprovalFilter = function() {
            var toggle = $('.approval-filter-select').val();
            var $elements = $('#tray-configuration-list #tray-approval').find('.uncounted-card');

            if (toggle == 'A') {
                $elements.show();
            } else {
                $elements.hide();
            }
        };

        var saveTrayConfigurationInstruments = function() {
            if (proposedTray == null || proposedTray.SpecialtyID == null) {
                alert('No specialty selected for tray.  Please assign a specialty.');
                return;
            }

            var trayProposalId = $('.configure-tray-select').val();
            var instruments = new Array();
            var proceed = true;

            $.each($('.tray-configuration-instruments .instrument-row'), function(idx, row) {
                var $row = $(row);
                var instrumentId = $row.data('instrument-id');
                var quantity = $row.find('.config-quantity').val();
                var reason = $row.find('.config-reason').val();
                var comments = $row.find('.config-comments').val();
                var categoryId = $row.find('.config-category').val();
                var eponymId = $row.find('.config-eponym').val();
                var typeId = $row.find('.config-type').val();
                var description = $row.find('.config-description').val();
                var size = $row.find('.config-size').val();
                var sequence = $row.find('.config-sequence').val();
                
                if (_.find(instruments, {'Sequence' : sequence}) != null) {
                    alert('Error - Sequence: ' + sequence + ' found multiple times.');
                    proceed = false;
                    return false;
                }

                instruments.push({
                    InstrumentID: instrumentId,
                    Quantity: quantity,
                    Reason: reason,
                    Comments: comments,
                    CategoryID: categoryId,
                    EponymID: eponymId,
                    TypeID: typeId,
                    Description: description,
                    Size: size,
                    Sequence: sequence
                });
            });

            if (!proceed)
                return;

            trayRationalization.updateProposedTrayItems(trayProposalId, instruments, function(data) {
                refreshPage(trayProposalId);
                alert('Saved');
            });
        };

        var exportTrayConfiguration = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            
            if (proposedTrayId == null || proposedTrayId == '')
                return;

            var type = $(this).data('type');
            trayRationalization.getProposedTrayExport(proposedTrayId, type, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text().trim();

                switch (type) {
                    case 'surgical':
                        filename = proposedName + ' Proposed Tray Configuration - SURGICAL TECH.csv';
                        break;
                    case 'export':
                        filename = proposedName + ' Proposed Tray Configuration.csv';
                        break;
                    default:
                        filename = proposedName + ' Proposed Tray Configuration - SPECIALIST.csv';
                        break;
                }

                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var saveTrayCardConfiguration = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            
            if (proposedTrayId == null || proposedTrayId == '')
                return;

            var selectedTrays = new Array();
            $.each($('.configuration-card-row'), function() {
                var $cardRow = $(this);

                var exportItem = $cardRow.find('.configuration-card-chk').is(':checked');
                if (exportItem) {
                    selectedTrays.push({
                        CardID: $cardRow.data('card-id'),
                        TrayID: $cardRow.data('tray-id')
                    });
                }
            });

            if (selectedTrays.length == 0) {
                alert('No trays selected');
                return;
            }

            trayRationalization.putCardListExport(proposedTrayId, selectedTrays, function(data) {
                alert('Saved');
            });
        };

        var exportCardConfiguration = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            
            if (proposedTrayId == null || proposedTrayId == '')
                return;

            var selectedTrays = new Array();
            $.each($('.configuration-card-row'), function() {
                var $cardRow = $(this);

                var exportItem = $cardRow.find('.configuration-card-chk').is(':checked');
                if (exportItem) {
                    selectedTrays.push({
                        CardID: $cardRow.data('card-id'),
                        TrayID: $cardRow.data('tray-id')
                    });
                }
            });

            if (selectedTrays.length == 0) {
                alert('No trays selected');
                return;
            }

            trayRationalization.getCardListExport(proposedTrayId, selectedTrays, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Proposed Card Assignments.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var updateDetailSummary = function(e) {
            var instruments = 0;
            $.each($('.tray-detail-qty'), function(idx, dom) {
                var qty = $(dom).find('.proposed-qty').val();

                if (qty != '')
                    instruments += parseInt(qty);
            });
            
            var $editSummary = $('#detail-edit-summary')
            var sourceQty = $editSummary.data('source-qty');
            var ratio = instruments / sourceQty * 100;
            $editSummary.text(instruments + '/' + sourceQty + ' ' + ratio.toFixed(2) + '%');
        };

        var updateQuantityDetail = function() {
            var trayProposalId = $('.configure-tray-select').val();

            var instruments = new Array();
            $.each($('.tray-detail-qty'), function(idx, dom) {
                var qty = $(dom).find('.proposed-qty').val();
                var notes = $(dom).find('.proposed-notes').val();
                var instrumentId = $(dom).data('instrument-id');
                instruments.push({
                    InstrumentID: instrumentId,
                    Quantity: qty,
                    Notes: notes
                });
            });
            
            trayRationalization.updateProposedTrayQuantities(trayProposalId, instruments, function(data) {
                refreshPage(trayProposalId);
            });
        };

        var exportTrayDetail = function() {
            var trayProposalId = $('.configure-tray-select').val();
            var cardId = $('.detail-card').val();
            var trayIds = new Array();
            $.each($('.tray-detail-row'), function(idx, row) {
                var $row = $(row);
                var type = $row.find('.detail-tray-type').val();
                var trayId = $row.find('.detail-tray').val();
                if (trayId == '')
                    return;

                trayIds.push({
                    Type: type,
                    ID: trayId
                });
            });
            
            trayRationalization.getProposedTrayDetail(trayProposalId, trayIds, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Proposed Detail Item Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var sortCards = function(e) {
            e.preventDefault();
            
            var trayProposalId = $('.configure-tray-select').val();
            var overlapPcnt =  $('.config-overlap-pcnt').val();

            var $target = $(this);
            cardSortField = $target.data('sort-by');
            cardSortDir = $target.data('sort-dir');
            
            $('#please-wait-modal').modal('show');
            trayRationalization.getCardOverlap(trayProposalId, overlapPcnt, cardSortField, cardSortDir, function(data) {
                $('#please-wait-modal').modal('hide');

                $('#tray-card-list').html(compiledConfigCardList(data));
            });
        };

        var loadComparison = function () {
            var comparisons = new Array();
            $.each($('.tray-compare-line'), function (idx, dom) {
                var $compare = $(dom);
                comparisons.push({
                    CustomerID: $compare.find('.compare-tray').val(),
                    BaselineID: $compare.find('.baseline-tray').val()
                });
            });

            $('#please-wait-modal').modal('show');
            trayRationalization.trayRationalizationCompare(comparisons, function(data) {
                $('#please-wait-modal').modal('hide');
                $('#tray-comparison-list').html(compiledCompareList(data));
            });
        };

        var exportComparison = function () {
            var comparisons = new Array();
            $.each($('.tray-compare-line'), function (idx, dom) {
                var $compare = $(dom);
                comparisons.push({
                    CustomerID: $compare.find('.compare-tray').val(),
                    BaselineID: $compare.find('.baseline-tray').val()
                });
            });

            $('#please-wait-modal').modal('show');
            trayRationalization.getTrayRationalizationCompareCsv(comparisons, function (data) {
                $('#please-wait-modal').modal('hide');

                var filename = 'Tray Comparison.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var loadDetailReports = function() {
            $('#detail-analytics-btn').hide();
            $('#report-accordion').show();

            $('.tray-detail-report').text('Loading...');
            var $trayDetail = $('#tray-detail-list');

            var trayIds = new Array();
            $.each($trayDetail.find('.source-tray-summary'), function(idx, dom) {
                var trayId = $(dom).data('tray-id');
                if (trayId != '')
                    trayIds.push(trayId);
            });

            analytics.trayRationalization(null, null, trayIds, null, 'count', function(data) {
                var $report = $('#detail-report-tray-rationalization');
                $report.html(compiledReportOutputTemplate(data));
            });

            
            analytics.concordanceReport(null, null, null, trayIds, null, 'U', 'instrument_name', function(data) {
                var $report = $('#detail-report-tray-concordance');
                $report.html(compiledHorizontalOutputTemplate(data));
            });
        };

        var sortCommunicationHistory = function (e) {
            e.preventDefault();
            
            var $target = $(this);
            historySortField = $target.data('sort-by');
            historySortDir = $target.data('sort-dir');

            loadCommunicationSummary();
        };

        var loadCommunicationSummary = function () {
            var $communication = $('#communication-history');
            var phaseId = $communication.find('.history-phase').val();
            var trayVals = $communication.find('.history-tray').val();
            var senderId = $communication.find('.history-sender').val();

            trayRationalization.getCommunicationSummary(trayVals, phaseId, senderId, function (data) {
                if (historySortField != null) {
                    data.Communication = _.orderBy(data.Communication, [historySortField], [historySortDir]);
                }

                $('#communication-history-pnl').html(compiledCommunicationSummary(data));
            });
        };

        var saveCommunicationComments = function (e) {
            e.preventDefault();

            var $message = $(this).closest('tr');
            var historyId = $(this).data('id');
            var comments = $message.find('.comments').val();

            trayRationalization.updateCommunicationComments(historyId, comments, function (data) {
                loadCommunicationSummary();
            });
        };

        var newCommunication = function (e) {
            e.preventDefault();

            $('#communication-history-modal').modal('show');
        };

        var saveCommunicationHistory = function (e) {
            e.preventDefault();

            var $modal = $('#communication-history-modal');
            var phase = $modal.find('.history-phase').val();
            var activity = $modal.find('.history-activity').val();
            var tray = $modal.find('.history-tray').val();
            var audience = $modal.find('.history-audience').val();

            if (phase == '') {
                alert('Provide phase');
                return;
            }
            if (activity == '') {
                alert('Provide activity');
                return;
            }
            if (tray == '') {
                alert('Provide tray');
                return;
            }
            if (audience == '') {
                alert('Provide audience');
                return;
            }

            $('#communication-history-modal').modal('hide');
            trayRationalization.updateCommunicationHistory(phase, activity, tray, audience, function (data) {
                $modal.find('.history-phase').val('');
                $modal.find('.history-activity').val('');
                $modal.find('.history-tray').val('');
                $modal.find('.history-audience').val('');

                loadCommunicationSummary();
            });
        };

        var saveConsolidationPlan = function () {
            var proposals = new Array();
            $.each($('.consolidation-plan-row'), function (idx, dom) {
                var $proposal = $(dom);

                proposals.push({
                    TrayProposalID: $proposal.data('id'),
                    Level1Target: $proposal.find('.level-1-target').val(),
                    Level1Instances: $proposal.find('.level-1-instances').val(),
                    Level2Target: $proposal.find('.level-2-target').val(),
                    Level2Instances: $proposal.find('.level-2-instances').val(),
                    Level3Target: $proposal.find('.level-3-target').val(),
                    Level3Instances: $proposal.find('.level-3-instances').val()
                });
            });

            trayRationalization.updateConsolidationPlan(proposals, function (data) {
                alert('Saved');
            });
        };

        var loadDetail = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var rollup = $('#detail-type-rollup').val();
            var trayIds = new Array();
            $.each($('.tray-detail-row'), function(idx, row) {
                var $row = $(row);
                var type = $row.find('.detail-tray-type').val();
                var trayId = $row.find('.detail-tray').val();
                if (trayId == '')
                    return;

                trayIds.push({
                    Type: type,
                    ID: trayId
                });
            });

            $('#please-wait-modal').modal('show');
            trayRationalization.trayRationalizationDetail(proposedTrayId, rollup, trayIds, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text().trim();
                data.ProposedTray.TrayName = proposedName;

                $('#please-wait-modal').modal('hide');
                $('#tray-detail-list').html(compiledDetailList(data));

                summaryData.Detail = data;
                $('#tray-configuration-list #tray-approval').html(compiledApprovalTemplate(summaryData));
            });
        };

        var filterDetailTray = function() {
            var $row = $(this).closest('div.row');
            applyTrayDetailFilter($row);
        };

        var applyTrayDetailFilter = function($row) {
            var type = $row.find('.detail-tray-type').val();
            var options;
            if (type == 'P') {
                options = proposals.map(function(proposal) {
                    return { ID: proposal.TrayProposalID, Name: proposal.TrayName };
                });
            } else if (type == 'E') {
                options = collections.map(function(collection) {
                    return { ID: collection.ItemID, Name: collection.ItemDescription };
                });
            } else {
                options = trays.map(function(tray) {
                    return { ID: tray.ItemID, Name: tray.ItemDescription };
                });
            }

            var $tray = $row.find('.detail-tray');
            $tray.empty();
            var option = '<option value="">Choose</option>';
            $.each(options, function(idx, value) {
                option += '<option value="' + value.ID + '">' + value.Name + '</option>';
            });
            $tray.append(option);
        };

        var addDetailTray = function(e) {
            e.preventDefault();
            var $row = $(this).closest('div.row');
            $row.after(compiledDetailAdditional({ Trays: trays }));
            
            $row.parent().find('.select2').select2({ width: '400px'})
                .on('change', loadDetail);
        };

        var removeDetailTray = function(e) {
            e.preventDefault();
            var $row = $(this).closest('div.row');
            $row.remove();
        };

        var addComparisonLine = function (e) {
            e.preventDefault();

            var context = { Proposals: proposals};
            $('#tray-compare-pnl').append(compiledCompareLine(context));
        };

        var removeComparisonLine = function (e) {
            e.preventDefault();
            $(this).closest('.tray-compare-line').remove();
        };

        var editVennData = function() {
            var $button = $(this);
            var instrumentId = $button.data('instrument-id');
            var trayId = $button.data('tray-id');
            var quantity = $button.data('quantity');
            var instrument = $button.data('instrument');

            var $modal = $('#edit-tray-instrument-modal');
            $modal.modal('show');
            $modal.find('.edit-instrument-name').val(instrument);
            $modal.find('.edit-instrument-quantity').val(quantity);
            
            var tray = $button.hasClass('venn-tray');
            $modal.find('.edit-proposed-item-btn').text(tray ? 'Add to Proposed Tray' : 'Save');

            $modal.find('.edit-proposed-item-btn').data('instrument-id', instrumentId);
            $modal.find('.edit-proposed-item-btn').data('tray-id', trayId);
        };

        var editProposedItem = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var proposedTrayName = $('.configure-tray-select option:selected').text().trim();
            var $modal = $('#edit-tray-instrument-modal');
            var $button = $(this);
            
            var instrumentId = $button.data('instrument-id');
            var trayId = $button.data('tray-id');
            var quantity = $modal.find('.edit-instrument-quantity').val();

            if (quantity == '') {
                alert('Please provide desired quantity');
                return;
            }

             var instruments = [{
                            InstrumentID: instrumentId,
                            TrayItemID: trayId,
                            Quantity: quantity
                        }];

            
            trayRationalization.addProposedTrayItems(proposedTrayId, proposedTrayName, instruments, function(proposedTrayId) {
                $modal.modal('hide');
                refreshPage(proposedTrayId);
            });
        };

        var addVennTray = function (e) {
            e.preventDefault();

            var context = {
                Trays: trays
            };
            $('#tray-venn-header').append(compiledVennHdr(context));
            $('#tray-venn-header .select2').select2({ width: '400px' })
                .on('change', loadVenn);
        };

        var removeVennTray = function (e) {
            e.preventDefault();

            $(this).closest('.venn-tray-row').remove();
        };

        var loadVennTrays = function (e) {
            var trayType = $(this).val();
            var $tray = $(this).closest('.venn-tray-row');
            var $trayChoice = $tray.find('.venn-tray-choice');

            var options = new Array();
            switch (trayType) {
                case "tray":
                    $tray.find('.venn-tray-log').hide();
                    options = $.map(trays, function (tray) {
                        return { id: tray.ItemID, text: tray.ItemDescription };
                    });
                    break;
                case "proposed":
                    $tray.find('.venn-tray-log').show();
                    options = $.map(proposals, function (proposal) {
                        return { id: proposal.TrayProposalID, text: proposal.TrayName };
                    });
                    break;
            }

            $trayChoice.empty().select2({
                width: '400px',
                data: options
            }).trigger('change');
        };

        var loadVennDetail = function (e) {
            var $tray = $(this).closest('.venn-tray-row');
            var trayType = $tray.find('.venn-tray-type').val();
            var trayProposalId = $tray.find('.venn-tray-choice').val();
            var $trayLog = $tray.find('.venn-tray-log');

            if (trayType == 'tray') {
                loadVenn();
                return;
            }

            // load tray history
            trayRationalization.getTrayProposalLog(trayProposalId, function (data) {
                if (data.length > 0) {
                    data.pop();
                }
                data.push({ TrayProposalLogID: ' ', TrayName: 'Current Version'});

                options = $.map(data, function (logEntry) {
                    if (logEntry.LogEffective == null)
                        return { id: logEntry.TrayProposalLogID, text: logEntry.TrayName };
                    else
                        return { id: logEntry.TrayProposalLogID, text: moment(logEntry.LogEffective).format('MM/DD/YYYY HH:mm') };
                });

                $trayLog.empty().select2({
                    width: '400px',
                    data: options
                }).val(' ').trigger('change');
                loadVenn();
            });
        };

        var loadVenn = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var vennTrays = new Array();

            $.each($('.venn-tray-row'), function (idx, dom) {
                var $row = $(dom);
                var trayId = $row.find('.venn-tray-choice').val();
                var trayLogId = $row.find('.venn-tray-log').val();

                if (trayId != '') {
                    vennTrays.push({
                        TrayType: $row.find('.venn-tray-type').val(),
                        TrayLogID: trayLogId,
                        TrayID: trayId
                    });
                }
            });
            
            $('#venn-canvas').find('.venn-data,.venn-header').remove();

            if (vennTrays.length == 0) {
                $('#venn-summary').html('Please select a card or tray for analysis');
                return;
            }

            trayRationalization.trayRationalizationOverlap(proposedTrayId, vennTrays, function(data) {
                $('#venn-summary').html(compiledVennList(data));
            
                vennProposedString(200, data.Proposed, 'venn-data venn-proposed');
                vennProposedString(1250, data.Trays, 'venn-data venn-tray');
                vennProposedString(800, data.Shared, 'venn-data venn-shared');
            });
        };

        var vennProposedString = function(x, trays, className) {
            var canvas = d3.select('svg');
            var y = 220;
            
            $.each(trays, function(i, tray) {
                    canvas.append('text')
                        .attr('x', x)
                        .attr('y', y)
                        .attr('fill', 'green')
                        .attr('class', 'venn-header')
                        .text(tray.TrayName);
                    y += 20;
                    canvas.append('text')
                        .attr('x', x)
                        .attr('y', y)
                        .attr('fill', 'green')
                        .attr('class', 'venn-header')
                        .text('Instrument - Quantity - Used - Cost');
                    y += 20;

                    $.each(tray.Instruments, function(idx, item) {
                        var text = canvas.append('text')
                            .attr('x', x)
                            .attr('y', y)
                            .attr('fill', item.Warning ? 'red' : 'blue')
                            .attr('class', className)
                            .attr('data-instrument-id', item.InstrumentID)
                            .attr('data-tray-id', item.TrayItemID)
                            .attr('data-quantity', item.Quantity)
                            .attr('data-instrument', item.InstrumentName)
                            .text(item.InstrumentName + ' - ' + item.Quantity + ' - ' + item.AvgUsed + ' - $' + item.InstrumentCost);

                        y += 20;
                    });

                    y += 20;
                });
        };

        var auditSurgeonChanged = function(e) {
            var surgeonId = $(e.target).val();
            
            var $cardSelect = $('#tray-audit-modal .audit-case-card');
            $cardSelect.empty();

            if (surgeonId == '') {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                $cardSelect.append('<option value=""></option>');
                trayRationalization.surgeonCards([surgeonId], function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
        };

        var showSearchAuditCase = function() {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Audit');

            var proposedTrayId = $('.configure-tray-select').val();

            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('tray', proposedTrayId);
            $('#tray-audit-modal').modal('show');
        };

        var showSearchCountCase = function() {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Counting');

            var proposedTrayId = $('.configure-tray-select').val();

            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'C');
            $('.add-selected-cases-btn').data('tray', proposedTrayId);
            $('#tray-audit-modal').modal('show');
        };

        var showSearchCountCaseDashboard = function () {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Counting');

            var proposedTrayId = $(this).data('tray');

            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'C');
            $('.add-selected-cases-btn').data('tray', proposedTrayId);
            $('#tray-audit-modal').modal('show');
        };

        var downloadSummary = function() {
            var trayProposalId = $('.configure-tray-select').val();
            $('#please-wait-modal').modal('show');
            
            trayRationalization.getTraySummary(trayProposalId, function(data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var showDownloadAnalytics = function() {
            $('#analytics-modal').modal('show');
        };

        var downloadAnalytics = function() {
            var trayProposalId = $('.configure-tray-select').val();
            $('#analytics-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            var specialtyId = $('#analytic-specialty').val();
            var trayId = $('#analytic-tray').val();

            trayRationalization.getTraySummaryAnalytics(trayProposalId, specialtyId, trayId, function(data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var uploadApproval = function() {
            $('#upload-approval-modal').modal('show');
            var typeId = $(this).data('type-id');

            $('#file-upload-form').data('type-id', typeId);
        };

        var uploadApprovalExecute = function(typeId) {
            var fileSource = $('#import-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }
            
            var trayProposalId = $('.configure-tray-select').val();
            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);
            
            $('#upload-approval-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.putApproval(trayProposalId,
                typeId,
                formData,
                function(data) {
                    $('#please-wait-modal').modal('hide');
                    $('#import-file-source').val('');
                    refreshPage(trayProposalId);
                });
        };
        var uploadImplementationExecute = function (type, target) {
            var fileSource = $('#implementation-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }

            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);

            $('#implementation-upload-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            if (type == 'I') {
                trayRationalization.putImplementation(target,
                    formData,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var context = { Implementation: data };
                        $('#implementation-process').html(compiledImplementationGrid(context));

                        $('a[href="#imp-0"]').tab('show');
                    });
            } else {
                trayRationalization.putOrgChart(type,
                    target,
                    formData,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var context = { Proposals: data };
                        $('#implementation-org').html(compiledImplementationOrganization(context));

                        loadOrgPhotos();
                    });
            }
        };
        var rotateTrayPhoto = function (e) {
            var trayProposalId = $(this).data('id');
            var direction = $(this).data('direction');

            $('#tray-photo-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            trayRationalization.rotateTrayPhoto(trayProposalId,
                direction,
                function (data) {
                    loadTrayPhoto(trayProposalId);
                });

        };
        var deleteTrayPhoto = function (e) {
            var trayProposalId = $(this).data('id');

            $('#tray-photo-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            trayRationalization.deleteTrayPhoto(trayProposalId,
                function (data) {
                    loadTrayPhoto(trayProposalId);
                });

        };

        var uploadTrayPhoto = function (trayProposalId) {
            var fileSource = $('#photo-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }

            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);

            $('#tray-photo-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.putTrayPhoto(trayProposalId,
                formData,
                function (data) {
                    loadTrayPhoto(trayProposalId);
                });
        };

        var downloadApproval = function(e) {
            e.preventDefault();
            var trayProposalId = $('.configure-tray-select').val();
            var typeId = $(this).data('type-id');
            var filename = $(this).data('file');
            
            trayRationalization.getTrayApproval(trayProposalId, typeId, function(data) {
                var contentType = 'data: application/octet-stream';
                download(data, filename, contentType);
            });
        };

        var searchAuditCase = function() {
            var trayProposalId = $('.configure-tray-select').val();

            var surgeonUserId = $('.audit-case-surgeon').val();
            var specialtyId = $('.audit-case-specialty').val();
            var trayId = $('.audit-case-tray').val();
            var cardId = $('.audit-case-card').val();
            var beginDate = $('.audit-case-begin-date').val();
            var endDate = $('.audit-case-end-date').val();
            var target = $(this).data('target');
            
            $('#tray-audit-search-pnl').html('Searching...');

            trayRationalization.searchCases(trayProposalId,
                surgeonUserId,
                specialtyId,
                trayId,
                cardId,
                beginDate,
                endDate,
                target,
                function(data) {
                    $('#tray-audit-search-pnl').html(compiledAuditCaseList(data));
                });
        };

        var addAuditCases = function() {
            var surgeries = new Array();
            var target = $(this).data('target');
            var proposedTrayId = $(this).data('tray');

            $.each($('#tray-audit-search-pnl input'), function(idx, row) {
                var checked = $(this).is(':checked');
                if (checked) {
                    surgeries.push($(this).data('surgery-id'));
                }
            });
            
            if (surgeries.length == 0) {
                alert('No cases selected');
                return;
            }

            $('#tray-audit-modal').modal('hide');

            
            trayRationalization.addCaseAudit(proposedTrayId, surgeries, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var markCaseAudited = function() {
            var $button = $(this);
            var proposedTrayId = $('.configure-tray-select').val();
            var $row = $button.closest('tr');
            var surgeryId = $button.data('surgery-id');
            var target = $button.data('target');
            var scrubTechUserId = $row.find('.scrub-tech-user').val();

            if (scrubTechUserId == '') {
                alert('Please select auditing scrub technician');
                return;
            }

            trayRationalization.updateCaseAudit(proposedTrayId, surgeryId, scrubTechUserId, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var deleteCaseAudit = function(e) {
            e.preventDefault();
            var proceed = confirm('Delete this case?');

            if (!proceed)
                return;
            
            var proposedTrayId = $('.configure-tray-select').val();
            var surgeryId = $(this).data('surgery-id');
            var target = $(this).data('target');
            
            trayRationalization.deleteCaseAudit(proposedTrayId,
                surgeryId,
                target,
                function(data) {
                    refreshPage(proposedTrayId);
                });
        };

        var trayAuditExport = function() {
            var proposedTrayId = $('.configure-tray-select').val();

            trayRationalization.getTrayAuditExport(proposedTrayId, 'A', null, null, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Audit Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var trayCountExport = function() {
            var proposedTrayId = $('.configure-tray-select').val();

            trayRationalization.getTrayAuditExport(proposedTrayId, 'C', null, null, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Count Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var summaryAuditExport = function() {
            var auditType = $('#audit-summary-filter-type').val();
            var startDate = $('#audit-summary-start-date').val();
            var endDate = $('#audit-summary-end-date').val();

            trayRationalization.getTrayAuditExport(null, auditType, startDate, endDate, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Audit Summary.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var updateCountDetails = function() {
            var $container = $(this).closest('.tab-content');
            updateTrayAuditDetails($container, 'C');
        };

        var updateAuditDetails = function() {
            var $container = $(this).closest('.tab-content');
            updateTrayAuditDetails($container, 'A');
        };

        var updateTrayAuditDetails = function ($container, target) {
            var proposedTrayId = $('.configure-tray-select').val();

            var audits = new Array();
            $.each($container.find('.audit-summary-row'),
                function(idx, row) {
                    var $row = $(row);
                    audits.push({
                        SurgeryID: $row.data('surgery-id'),
                        SurgeryCpts: [
                            $row.find('.cpt-code-1').val(),
                            $row.find('.cpt-code-2').val(),
                            $row.find('.cpt-code-3').val()
                        ],
                        Comments: $row.find('.comments').val()
                });
            });

            trayRationalization.updateTrayAuditDetails(proposedTrayId, audits, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var downloadTrayProposalLog = function (e) {
            e.preventDefault();

            var proposedTrayId = $('.configure-tray-select').val();
            var logId = $(this).closest('tr').data('log-id');

            trayRationalization.getTrayProposalLogExport(proposedTrayId, logId, function (data) {
                var filename = 'TrayRationalization.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var showHistoryEdit = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var logId = $row.data('log-id');

            var $edit = $('.history-edit[data-log-id="' + logId + '"]').closest('tr');

            $row.hide();
            $edit.show();
        };

        var saveHistoryEdit = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var trayProposalLogId = $row.data('log-id');
            
            var requestor = $row.find('.requestor').val();
            var audience = $row.find('.audience').val();
            var changeType = $row.find('.change-type').val();
            var changeDescription = $row.find('.change-description').val();
            var affectedItems = $row.find('.affected-items').val();
            var changeDate = $row.find('.change-date').val();
            var changeTime = $row.find('.change-time').val();
            var comments = $row.find('.comments').val();

            var changeDateTime = moment(changeDate + ' ' + changeTime);            

            trayRationalization.updateTrayProposalLog(trayProposalLogId,
                requestor, audience, changeType, changeDescription, affectedItems, changeDateTime,
                comments, function (data) {
                    $('#tray-change-pnl').html(compiledTrayChangeTemplate(data));

                    $('.datepicker').datetimepicker({
                        format: 'MM/DD/YYYY'
                    });
                    $('.timepicker').datetimepicker({
                        format: 'HH:mm'
                    });
            });
        };

        var loadAuditSummary = function() {
            var trayId = $('#audit-summary-filter-tray').val();
            var auditType = $('#audit-summary-filter-type').val();
            var specialtyId = $('#audit-summary-filter-specialty').val();
            var startDate = $('#audit-summary-start-date').val();
            var endDate = $('#audit-summary-end-date').val();

            trayRationalization.getAuditSummary(auditType, trayId, specialtyId, startDate, endDate, function(data) {
                $('#tray-audit-summary-list').html(compiledAuditSummaryList(data));
            });
        };
    
        // Initialize the page.
        init();

    // Public API
    return {};
});