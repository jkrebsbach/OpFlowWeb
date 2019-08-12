/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'downloadjs',
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/controller/tray-rationalization-partial',
        'opflow/model/item-rationalization',
        'opflow/model/tray-rationalization',
        'text!opflow/view/tray-rationalization/tray-summary.html', 
        'text!opflow/view/tray-rationalization/tray-edit-modal-template.html', 
        'text!opflow/view/tray-rationalization/tray-history-list.html', 
        'text!opflow/view/item-rationalization/item-configuration-header.html', 
        'text!opflow/view/item-rationalization/item-configuration-item-list.html',   
        'text!opflow/view/tray-rationalization/tray-configuration-card-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html',
        'text!opflow/view/tray-rationalization/tray-detail-additional.html',
        'text!opflow/view/tray-rationalization/tray-venn-header.html',    
        'text!opflow/view/tray-rationalization/tray-venn-list.html', 
        'text!opflow/view/tray-rationalization/tray-audit-list.html', 
        'text!opflow/view/tray-rationalization/tray-count-list.html', 
        'text!opflow/view/tray-rationalization/tray-approval-template.html', 
        'text!opflow/view/tray-rationalization/tray-audit-search-modal.html',
        'text!opflow/view/tray-rationalization/tray-audit-case-list.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-header.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-list.html', 
        'text!opflow/view/tray-rationalization/analytics-modal-template.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalizationPartial, itemRationalization, trayRationalization, 
        traySummaryTemplate, editModalTemplate, trayHistoryTemplate,
        configurationHeaderTemplate, configurationItemListTemplate, configurationCardListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate, detailAdditionalTemplate, vennHeaderTemplate, vennListTemplate, 
        auditListTemplate, countListTemplate, approvalTemplate, auditSearchModal, auditCaseListTemplate,
        auditSummaryHeader, auditSummaryListTemplate,
        analyticsModalTemplate) {

        var compiledTraySummaryTemplate = hbr.compile(traySummaryTemplate);
        var compiledModalTemplate = hbr.compile(editModalTemplate);
        var compiledHistoryTemplate = hbr.compile(trayHistoryTemplate);
        var compiledConfigHdr = hbr.compile(configurationHeaderTemplate);
        var compiledConfigItemList = hbr.compile(configurationItemListTemplate);
        var compiledConfigCardList = hbr.compile(configurationCardListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);
        var compiledDetailAdditional = hbr.compile(detailAdditionalTemplate);
        var compiledVennHdr = hbr.compile(vennHeaderTemplate);
        var compiledVennList = hbr.compile(vennListTemplate);
        var compiledAuditList = hbr.compile(auditListTemplate);
        var compiledCountList = hbr.compile(countListTemplate);
        var compiledApprovalTemplate = hbr.compile(approvalTemplate);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledAuditSummaryHdr = hbr.compile(auditSummaryHeader);
        var compiledAuditSummaryList = hbr.compile(auditSummaryListTemplate);

        var compiledAnalyticsModalTemplate = hbr.compile(analyticsModalTemplate);

        var proposals = null;
        var specialties = null;
        var categories = null;
        var eponyms = null;
        var types = null;
        var trays = null;
        var collections = null;
        var surgeons = null;
        var questions = null;
        var vendor = false;

        var proposedTray = null;
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('.content-wrapper').on('click', '.tray-audit-process-btn', showAuditProcess);
        
        $('#item-configuration-header').on('click', '#item-refresh-btn', setupConfiguration);
        
        refreshPage();
    };

    var captureDetail = function() {
        var trays = new Array();
        $.each($('.tray-detail-row'), function(idx, dom) {
            trays.push({
                Type: $(dom).find('.detail-tray-type').val(),
                ItemID: $(dom).find('.detail-tray').val()
            });
        });

        var result = {
            Trays: trays
        };

        return result;
    };

        var applyDetail = function(detailData) {
            if (detailData.Trays == null)
                return;

            var trays = $('.tray-detail-row');
            $.each(detailData.Trays, function(idx, tray) { 
                if (trays.length <= idx) {
                    addDetailTray();
                    trays = $('.tray-detail-row');
                }
                var $tray = $(trays[idx]);
                $tray.find('.detail-tray-type').val(tray.Type);
                applyTrayDetailFilter($tray);
                $tray.find('.detail-tray').val(tray.ItemID);
            });
        };

    var refreshPage = function () {
        var vennTray1 = $('.venn-tray-1').val();
        var vennTray2 = $('.venn-tray-2').val();
        var detailData = captureDetail();

        trayRationalization.getTrayRationalization(function(data) {
            proposals = data.Proposals;
            specialties = data.Specialties;
            categories = data.Categories;
            eponyms = data.Eponyms;
            types = data.Types;
            surgeons = data.Surgeons;
            trays = data.Trays;
            collections = data.Collections;
            questions = data.Questions;
            vendor = data.Vendor;

            trayRationalizationPartial.init(specialties, trays, surgeons, questions, vendor, refreshPage);
            
            $('#item-configuration-header').html(compiledConfigHdr(data));

            $('#edit-tray-proposal-modal').html(compiledModalTemplate(data));
            $('#tray-comparison-header').html(compiledCompareHdr(data));
            $('#tray-detail-header').html(compiledDetailHdr(data));
            $('#tray-venn-header').html(compiledVennHdr(data));
            $('#tray-audit-modal').html(compiledAuditSearch(data));
            $('#tray-audit-summary-header').html(compiledAuditSummaryHdr(data));
            $('#analytics-modal').html(compiledAnalyticsModalTemplate(data)).find('.select2').select2({ width: '400px'});

            $('#audit-summary-start-date').val(moment().format('M/D/YYYY'));
            $('#audit-summary-end-date').val(moment().add(3, 'M').format('M/D/YYYY'));

            $('.venn-tray-1').val(vennTray1);
            $('.venn-tray-2').val(vennTray2);

            applyDetail(detailData);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            $('#tray-detail-header .select2').select2({ width: '400px' })
                .on('change', loadDetail);
            
            $('#tray-audit-modal .select2').select2({ width: '400px' });

            $('#tray-audit-summary-header .select2').select2({ width: '400px' })
                .on('change', loadAuditSummary);
            
            setupConfiguration();
            loadAuditSummary();
        });
    };

        var refreshItemRationalization = function(e) {

        };

        var showAuditProcess = function(e) {
            $('#audit-protocol-modal').modal('show');
        };
        
        var setupConfiguration = function() {
            var configurationTab = $('#item-configuration-list .nav-tabs li.active a').attr('href');

            $('#item-configuration-list #items').text('Loading ...');

            var specialtyId = $('#item-specialty-filter').val();
            var minCost = $('#item-min-cost').val();
            var maxCost = $('#item-max-cost').val();

            itemRationalization.getItems(specialtyId, minCost, maxCost, function(data) {
                proposedTray = data.ProposedTray;

                var activeInstruments = _.filter(data.Instruments, instrument => instrument.HistoryType == null);
                data.Quantity = _.sumBy(activeInstruments, 'Quantity');
                data.SourceQty = _.sumBy(activeInstruments, 'SourceQty');

                data.Eponyms = eponyms;
                data.Types = types;

                $('#proposed-tray-summary').html(compiledTraySummaryTemplate(data));
                
                $('#item-configuration-list #items').html(compiledConfigItemList(data));
                $('#item-configuration-list #cards').html(compiledConfigCardList(data));
                $('#item-configuration-list #tray-audit-list').html(compiledAuditList(data));
                $('#item-configuration-list #tray-count-list').html(compiledCountList(data));
                $('#item-configuration-list #tray-approval').html(compiledApprovalTemplate(data));

                toggleApprovalFilter();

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

                if (configurationTab != null) {
                    $('#tray-configuration-list a[href="' + configurationTab + '"]').tab('show');
                }
            });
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


        var loadDetail = function() {
            var proposedTrayId = $('.configure-tray-select').val();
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

            if (cardId == '' && trayIds.length == 0) {
                $('#tray-detail-list').text('Please select a card or tray for analysis');
                return;
            }

            $('#please-wait-modal').modal('show');
            trayRationalization.trayRationalizationDetail(proposedTrayId, cardId, trayIds, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text().trim();
                data.ProposedTray = {
                    TrayName : proposedName,
                    Quantity : 23
                };

                $('#please-wait-modal').modal('hide');
                $('#tray-detail-list').html(compiledDetailList(data));
            });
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
                .on('change', loadDetail);;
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